"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Elements } from "@stripe/react-stripe-js";
import { getStripe } from "@/lib/stripe";
import CheckoutForm from "./CheckoutForm";

type Step =
  | { name: "select" }
  | { name: "pay"; orderId: number; clientSecret: string; total: number; quantity: number }
  | { name: "pending"; orderId: number; total: number; quantity: number }
  | { name: "done"; total: number; quantity: number }
  | { name: "failed" };

// Stripe's iframe can't read our CSS, so the current theme's token values are read
// from the page (globals.css stores them as "R G B") and handed over as hex.
function stripeAppearance() {
  const css = getComputedStyle(document.documentElement);
  const hex = (token: string) =>
    "#" + css.getPropertyValue(`--${token}`).trim().split(/\s+/).map((n) => Number(n).toString(16).padStart(2, "0")).join("");
  return {
    theme: document.documentElement.dataset.theme === "dark" ? ("night" as const) : ("stripe" as const),
    variables: {
      colorPrimary: hex("primary"),
      colorBackground: hex("background"),
      colorText: hex("on-surface"),
      colorDanger: hex("error"),
      fontFamily: '"Public Sans", system-ui, -apple-system, sans-serif',
      borderRadius: "8px", // radius-sm
    },
  };
}

// Stripe's iframe can't see this page's CSS variables or next/font files, so
// the family is named literally and loaded here.
const STRIPE_FONTS = [
  { cssSrc: "https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600&display=swap" },
];

// Polls GET /api/orders/:id rather than trusting the client-side Stripe
// confirmation, since the ticket isn't actually Purchased until
// POST /webhooks/stripe lands and flips it — that can trail the browser's
// confirmPayment call by a beat.
const POLL_INTERVAL_MS = 1500;

function scrollToTickets() {
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("tickets")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
}
const POLL_TIMEOUT_MS = 30_000;

export default function PurchaseTickets({
  eventId,
  remaining,
  pricePerTicket,
  isLoggedIn,
}: {
  eventId: number;
  remaining: number;
  pricePerTicket: number | null;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const maxQty = Math.min(8, remaining);
  const [quantity, setQuantity] = useState(1);
  const [reserving, setReserving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<Step>({ name: "select" });
  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
    };
  }, []);

  // Card form / confirmation: bring the panel to the top so Pay and the result aren't below
  // the fold. Stripe's iframe keeps growing after it mounts, so re-aim on each resize for a
  // moment, and stop as soon as the visitor scrolls on their own.
  useEffect(() => {
    if (step.name !== "pay" && step.name !== "done") return;
    const panel = document.getElementById("tickets");
    if (!panel) return;
    const observer = new ResizeObserver(scrollToTickets);
    observer.observe(panel);
    const stop = () => observer.disconnect();
    const timer = setTimeout(stop, 1500);
    window.addEventListener("wheel", stop, { once: true });
    window.addEventListener("touchstart", stop, { once: true });
    return () => {
      stop();
      clearTimeout(timer);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, [step.name]);

  if (step.name === "done") {
    return (
      <div role="status" className="mt-4 flex flex-col gap-space-8 rounded-radius-md border-2 border-primary bg-surface-container-highest p-space-16">
        <h3 className="font-heading text-title-large text-on-surface">You&apos;re going!</h3>
        <p className="text-body-medium text-on-surface">
          {step.quantity} ticket{step.quantity === 1 ? "" : "s"} confirmed · ${step.total.toFixed(2)} total
        </p>
        <Link
          href="/account"
          className="mt-space-8 inline-flex min-h-11 items-center justify-center self-start rounded-radius-sm bg-primary px-4 py-2 text-label-large text-on-primary"
        >
          View my tickets
        </Link>
      </div>
    );
  }

  if (step.name === "failed") {
    return (
      <div className="mt-4 flex flex-col gap-2">
        <p className="rounded-radius-sm bg-error-container px-3 py-2 text-body-medium text-on-error-container">
          That payment didn&apos;t go through, so we released your spot. No charge was made. Try again when
          you&apos;re ready.
        </p>
        <button
          onClick={() => setStep({ name: "select" })}
          className="self-start rounded-radius-sm bg-primary px-4 py-2 text-label-large text-on-primary"
        >
          Try again
        </button>
      </div>
    );
  }

  if (step.name === "pending") {
    return (
      <div className="mt-4 flex items-center gap-3 rounded-radius-sm bg-tertiary-container px-4 py-3 text-title-small text-on-tertiary-container">
        <span className="h-4 w-4 flex-none animate-spin rounded-radius-full border-2 border-on-tertiary-container border-t-transparent" />
        Confirming your payment now.
      </div>
    );
  }

  if (step.name === "pay") {
    return (
      <Elements
        stripe={getStripe()}
        options={{ clientSecret: step.clientSecret, appearance: stripeAppearance(), fonts: STRIPE_FONTS }}
      >
        <div data-checkout>
          {/* Summary of the reservation the server just created (its own qty and total). */}
          <p className="mt-4 flex justify-between rounded-radius-sm bg-surface-container-highest px-3 py-2 text-body-medium text-on-surface">
            <span>
              {step.quantity} ticket{step.quantity === 1 ? "" : "s"} reserved
            </span>
            <span className="text-title-medium">${step.total.toFixed(2)}</span>
          </p>
          <CheckoutForm
            total={step.total}
            onCancel={() => setStep({ name: "select" })}
            onSettled={() => {
              setStep({ name: "pending", orderId: step.orderId, total: step.total, quantity: step.quantity });
              pollOrder(step.orderId, step.total, step.quantity);
            }}
          />
        </div>
      </Elements>
    );
  }

  if (remaining <= 0) {
    return <div className="mt-4 rounded-radius-sm bg-error-container px-4 py-3 text-title-small text-on-error-container">Sold out</div>;
  }

  if (pricePerTicket === null) {
    return <p className="mt-4 text-body-medium text-on-surface-variant">Ticket sales haven&apos;t opened for this event yet.</p>;
  }

  function pollOrder(orderId: number, total: number, quantity: number) {
    const startedAt = Date.now();
    pollTimer.current = setInterval(async () => {
      const res = await fetch(`/api/orders/${orderId}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.status === "Completed") {
        if (pollTimer.current) clearInterval(pollTimer.current);
        setStep({ name: "done", total, quantity });
        router.refresh();
        return;
      }
      if (res.ok && data.status === "Refunded") {
        if (pollTimer.current) clearInterval(pollTimer.current);
        setStep({ name: "failed" });
        router.refresh();
        return;
      }
      if (Date.now() - startedAt > POLL_TIMEOUT_MS) {
        if (pollTimer.current) clearInterval(pollTimer.current);
        setError("This is taking longer than expected. Check back shortly; your order may still complete.");
        setStep({ name: "select" });
      }
    }, POLL_INTERVAL_MS);
  }

  async function handleReserve() {
    if (!isLoggedIn) {
      router.push(`/login?next=${encodeURIComponent(`/events/${eventId}`)}`);
      return;
    }
    setReserving(true);
    setError(null);

    const res = await fetch("/api/tickets/purchase", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_id: eventId, quantity }),
    });
    const data = await res.json().catch(() => ({}));
    setReserving(false);

    if (!res.ok) {
      setError(data.error ?? "Something went wrong. Try again.");
      return;
    }

    setStep({
      name: "pay",
      orderId: data.order_id,
      clientSecret: data.client_secret,
      total: data.total_amount,
      quantity: data.quantity,
    });
    router.refresh();
  }

  return (
    <div className="mt-4 flex flex-col gap-3">
      {error && <p className="rounded-radius-sm bg-error-container px-3 py-2 text-body-medium text-on-error-container">{error}</p>}
      <div className="flex items-center justify-between gap-3">
        <span id="quantity-label" className="text-label-large text-on-surface">
          Tickets
        </span>
        <div
          role="group"
          aria-labelledby="quantity-label"
          className="flex items-center rounded-radius-full border border-outline bg-surface-container-lowest"
        >
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Remove a ticket"
            className="w-11 rounded-radius-full text-title-large text-primary disabled:text-on-surface-variant disabled:opacity-40"
          >
            −
          </button>
          <output aria-live="polite" className="w-8 text-center text-title-medium text-on-surface">
            {quantity}
          </output>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
            disabled={quantity >= maxQty}
            aria-label="Add a ticket"
            className="w-11 rounded-radius-full text-title-large text-primary disabled:text-on-surface-variant disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>
      <p className="flex justify-between border-t border-outline-variant pt-space-8 text-body-medium text-on-surface-variant">
        <span>
          {quantity} × ${pricePerTicket.toFixed(2)}
        </span>
        <span className="text-title-medium text-on-surface">${(pricePerTicket * quantity).toFixed(2)}</span>
      </p>
      <button
        onClick={handleReserve}
        disabled={reserving}
        className="rounded-radius-sm bg-primary px-4 py-2 text-label-large text-on-primary disabled:opacity-50"
      >
        {reserving
          ? "Reserving…"
          : `Reserve ${quantity} ticket${quantity === 1 ? "" : "s"}`}
      </button>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { getEvent, getEventTickets, LOW_STOCK } from "@/lib/api";
import { formatEventDateTime } from "@/lib/format";
import { getSessionUser } from "@/lib/session";
import MobileTicketBar from "./MobileTicketBar";
import PurchaseTickets from "./PurchaseTickets";

export default async function EventDetailPage({ params }: { params: { id: string } }) {
  const eventId = Number(params.id);
  if (!Number.isInteger(eventId) || eventId < 1) {
    notFound();
  }

  const event = await getEvent(eventId);
  // Drafts aren't public. Completed/Canceled stay visible so past orders can link to them.
  if (!event || event.status === "Draft") {
    notFound();
  }

  const [tickets, user] = await Promise.all([getEventTickets(eventId), getSessionUser()]);
  const activeTickets = tickets.filter((t) => t.status !== "Refunded");
  const prices = activeTickets.map((t) => Number(t.price)).filter((p) => !Number.isNaN(p));
  const minPrice = prices.length ? Math.min(...prices) : null;
  const remaining = Math.max(0, event.capacity - activeTickets.length);
  const soldOut = remaining <= 0;

  return (
    <main className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto max-w-3xl lg:max-w-5xl">
        <Link href="/events" className="mb-6 inline-flex min-h-11 items-center text-label-large text-primary">
          ← Back to events
        </Link>
        <hr className="mb-8 border-outline-variant" />

        {/* lg+: info left, sticky Tickets panel right. Below lg this wrapper is plain block flow.
            Once the card form is open ([data-checkout]) the panel spans both columns, so Stripe
            gets room to put card, expiry and CVC on one row instead of stacking them. */}
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-space-32">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {event.categories.map((category) => (
                <span
                  key={category.category_id}
                  className="rounded-radius-full bg-secondary-container px-3 py-1 text-label-medium text-on-secondary-container"
                >
                  {category.name}
                </span>
              ))}
              {event.status !== "Published" && (
                <span className="rounded-radius-full bg-surface-variant px-3 py-1 text-label-medium text-on-surface-variant">
                  {event.status}
                </span>
              )}
            </div>

            <h1 className="mb-6 mt-3 font-heading text-headline-large text-on-background">{event.title}</h1>

            <div className="mb-6 flex flex-col gap-2 rounded-radius-md bg-surface-container p-space-16">
              <p className="text-title-medium text-on-surface">{formatEventDateTime(event.start_time)}</p>
              <p className="text-body-medium text-on-surface-variant">
                {event.venue.name}
                {event.venue.address ? `, ${event.venue.address}` : ""}
                {event.venue.city ? `, ${event.venue.city}` : ""}
              </p>
            </div>

            {event.description && (
              <p className="mb-6 whitespace-pre-line text-body-large text-on-surface">
                {event.description}
              </p>
            )}
          </div>

          <div
            id="tickets"
            className="scroll-mt-space-16 rounded-radius-lg bg-surface-container-high p-space-24 lg:sticky lg:top-space-24 lg:has-[[data-checkout]]:static lg:has-[[data-checkout]]:col-span-2"
          >
            <h2 className="mb-2 font-heading text-title-large text-on-surface">Tickets</h2>
            {/* The API charges the lowest existing ticket price, so that is the only price shown. */}
            <p className="text-body-medium text-on-surface-variant">
              {minPrice === null ? "No tickets available yet." : `$${minPrice.toFixed(2)} per ticket`}
            </p>
            {/* Low availability is a tertiary badge, matching the event cards, so it reads the same in both themes. */}
            {!soldOut && remaining <= LOW_STOCK ? (
              <p className="mt-2 inline-block rounded-radius-full bg-tertiary-container px-3 py-1 text-label-medium text-on-tertiary-container">
                Only {remaining} spots left
              </p>
            ) : (
              <p className={`mt-1 text-title-small ${soldOut ? "text-error" : "text-on-surface"}`}>
                {soldOut ? "Sold out" : `${remaining.toLocaleString("en-US")} spots left`}
              </p>
            )}
            {event.status === "Published" && (
              <PurchaseTickets
                eventId={event.event_id}
                remaining={remaining}
                pricePerTicket={minPrice}
                isLoggedIn={!!user}
              />
            )}
          </div>
        </div>
      </div>
      {event.status === "Published" && !soldOut && minPrice !== null && <MobileTicketBar price={minPrice} />}
    </main>
  );
}

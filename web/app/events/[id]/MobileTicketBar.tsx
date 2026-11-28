"use client";

import { useEffect, useState } from "react";

// Phones only: the Tickets panel sits below the title, date and description, so the price and
// a way to buy stay pinned to the bottom (M3 bottom app bar) until the panel itself is on screen.
export default function MobileTicketBar({ price }: { price: number }) {
  const [panelVisible, setPanelVisible] = useState(false);

  useEffect(() => {
    const panel = document.getElementById("tickets");
    if (!panel) return;
    // "Visible" means most of the panel (and so its Reserve button) is on screen, not just its top edge.
    const observer = new IntersectionObserver(([entry]) => setPanelVisible(entry.intersectionRatio >= 0.6), {
      threshold: [0, 0.6, 1],
    });
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  function goToTickets() {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("tickets")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }

  return (
    <div
      aria-hidden={panelVisible}
      className={`fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-space-16 border-t border-outline-variant bg-surface-container px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 transition-transform duration-200 motion-reduce:transition-none md:hidden ${
        panelVisible ? "pointer-events-none translate-y-full" : "translate-y-0"
      }`}
    >
      <p className="text-body-medium text-on-surface-variant">
        From <span className="text-title-medium text-on-surface">${price.toFixed(2)}</span>
      </p>
      <button
        type="button"
        onClick={goToTickets}
        tabIndex={panelVisible ? -1 : 0}
        className="rounded-radius-sm bg-primary px-6 text-label-large text-on-primary"
      >
        Get tickets
      </button>
    </div>
  );
}

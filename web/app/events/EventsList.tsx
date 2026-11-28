"use client";

import { useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import type { Category, EventSummary } from "@/lib/api";
import EventCard from "./EventCard";

const CHIP = "shrink-0 whitespace-nowrap rounded-radius-full border px-4 py-2 text-label-large transition-colors";
const CHIP_ON = "border-transparent bg-primary-container text-on-primary-container";
const CHIP_OFF = "border-outline text-on-surface hover:bg-surface-container";

export default function EventsList({
  events,
  categories,
}: {
  events: EventSummary[];
  categories: Category[];
}) {
  // Filters live in the URL (?category=&q=) so Back from an event restores them
  // and a filtered view can be linked to, e.g. from the home page category tiles.
  const searchParams = useSearchParams();
  const selectedCategory = Number(searchParams.get("category")) || null;
  const query = searchParams.get("q") ?? "";
  const reduceMotion = useReducedMotion();
  const chipRow = useRef<HTMLDivElement>(null);

  // On phones the chip row scrolls; bring a preselected chip (e.g. from a home tile) into view.
  useEffect(() => {
    const row = chipRow.current;
    const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row || !chip) return;
    const offset = chip.getBoundingClientRect().left - row.getBoundingClientRect().left;
    row.scrollLeft += offset - (row.clientWidth - chip.offsetWidth) / 2;
  }, []);

  function setParam(key: "category" | "q", value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const qs = params.toString();
    // replaceState (not router.replace) updates the URL without a server round-trip.
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }

  const filteredEvents = useMemo(() => {
    // Every typed word must start a word in the title, venue or city ("art" finds "Art Showcase", not "Startup").
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return events.filter((event) => {
      if (selectedCategory !== null && !event.categories.some((c) => c.category_id === selectedCategory)) return false;
      const words = `${event.title} ${event.venue_name} ${event.venue_city ?? ""}`.toLowerCase().split(/[^a-z0-9]+/);
      return terms.every((t) => words.some((w) => w.startsWith(t)));
    });
  }, [events, selectedCategory, query]);

  return (
    <div className="flex flex-col gap-space-16">
      <div className="relative">
        <label htmlFor="event-search" className="sr-only">
          Search events
        </label>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 fill-none stroke-on-surface-variant"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="event-search"
          type="search"
          value={query}
          onChange={(e) => setParam("q", e.target.value)}
          placeholder="Search by event, venue or city"
          className="w-full rounded-radius-sm border-2 border-outline bg-surface-container-lowest py-2 pl-10 pr-3 text-body-large text-on-surface placeholder:text-on-surface-variant"
        />
      </div>

      {/* Phones: one swipeable row bleeding to the screen edge. sm+: wraps. */}
      <div ref={chipRow} className="-mx-6 flex gap-2 overflow-x-auto px-6 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        <button
          onClick={() => setParam("category", null)}
          aria-pressed={selectedCategory === null}
          className={`${CHIP} ${selectedCategory === null ? CHIP_ON : CHIP_OFF}`}
        >
          All
        </button>
        {categories.map((category) => (
          <button
            key={category.category_id}
            onClick={() => setParam("category", String(category.category_id))}
            aria-pressed={selectedCategory === category.category_id}
            className={`${CHIP} ${selectedCategory === category.category_id ? CHIP_ON : CHIP_OFF}`}
          >
            {category.name}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="text-label-large text-on-surface-variant">
        {filteredEvents.length} {filteredEvents.length === 1 ? "event" : "events"}
      </p>

      {filteredEvents.length === 0 ? (
        <div className="flex flex-col items-center gap-space-16 rounded-radius-md bg-surface-container-low p-space-32 text-center">
          <p className="text-title-medium text-on-surface-variant">No events match your search.</p>
          <button
            onClick={() => window.history.replaceState(null, "", window.location.pathname)}
            className="rounded-radius-sm border border-outline px-4 text-label-large text-secondary"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-space-16 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event, i) => (
            <motion.div
              key={event.event_id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              // Stagger across a row; reduced motion keeps the fade but drops the slide.
              transition={{
                duration: 0.4,
                ease: "easeOut",
                delay: (i % 3) * 0.08,
                y: reduceMotion ? { duration: 0 } : undefined,
              }}
            >
              <EventCard event={event} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

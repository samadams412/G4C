import Link from "next/link";
import type { EventSummary } from "@/lib/api";
import { formatEventDate } from "@/lib/format";

// "Only N left" shows at or below this many spots; it uses tertiary, the system's urgency role.
const LOW_STOCK = 150;

export default function EventCard({ event }: { event: EventSummary }) {
  const remaining = Math.max(0, event.capacity - event.tickets_taken);

  return (
    <Link href={`/events/${event.event_id}`} className="block h-full rounded-radius-md">
      <article className="flex h-full flex-col gap-3 rounded-radius-md bg-surface-container p-space-16 transition-transform hover:-translate-y-1 motion-reduce:transition-none">
        <div className="flex flex-wrap gap-2">
          {event.categories.map((category) => (
            <span
              key={category.category_id}
              className="rounded-radius-full bg-secondary-container px-3 py-1 text-label-medium text-on-secondary-container"
            >
              {category.name}
            </span>
          ))}
          {remaining === 0 ? (
            <span className="rounded-radius-full bg-error-container px-3 py-1 text-label-medium text-on-error-container">
              Sold out
            </span>
          ) : (
            remaining <= LOW_STOCK && (
              <span className="rounded-radius-full bg-tertiary-container px-3 py-1 text-label-medium text-on-tertiary-container">
                Only {remaining} left
              </span>
            )
          )}
        </div>
        <h2 className="font-heading text-title-large text-on-surface">{event.title}</h2>
        <p className="text-body-medium text-on-surface-variant">
          {event.venue_name}
          {event.venue_city ? ` · ${event.venue_city}` : ""}
        </p>
        {event.description && (
          <p className="line-clamp-2 text-body-medium text-on-surface-variant">{event.description}</p>
        )}
        <div className="mt-auto flex items-baseline justify-between gap-space-8 pt-space-4">
          <p className="text-label-large text-primary">{formatEventDate(event.start_time)}</p>
          {event.min_price !== null && (
            <p className="text-title-small text-on-surface">From ${event.min_price.toFixed(2)}</p>
          )}
        </div>
      </article>
    </Link>
  );
}

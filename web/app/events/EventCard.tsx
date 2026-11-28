import Link from "next/link";
import type { EventSummary } from "@/lib/api";
import { formatEventDate } from "@/lib/format";

export default function EventCard({ event }: { event: EventSummary }) {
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
        </div>
        <h2 className="font-heading text-title-large text-on-surface">{event.title}</h2>
        {event.description && (
          <p className="line-clamp-2 text-body-medium text-on-surface-variant">{event.description}</p>
        )}
        <p className="mt-auto text-label-large text-primary">{formatEventDate(event.start_time)}</p>
      </article>
    </Link>
  );
}

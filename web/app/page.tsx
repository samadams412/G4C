import Link from "next/link";
import { getCategories, getEvents, type Category, type EventSummary } from "@/lib/api";
import CountUp from "./CountUp";
import EventCard from "./events/EventCard";
import HeroShapes from "./HeroShapes";

const SECTION_HEADING = "font-heading text-headline-small text-on-background";
const SEE_ALL = "inline-flex min-h-11 items-center text-label-large text-primary";

export default async function Home() {
  let events: EventSummary[] = [];
  let categories: Category[] = [];
  let eventCount = 0;
  try {
    const [result, cats] = await Promise.all([getEvents(), getCategories()]);
    events = result.events;
    eventCount = result.total;
    categories = cats;
  } catch {
    // The sections below are optional; keep the hero working even if the API is down.
  }

  const soon = events.slice(0, 6);
  const categoryTiles = categories
    .map((c) => ({ ...c, count: events.filter((e) => e.categories.some((x) => x.category_id === c.category_id)).length }))
    .filter((c) => c.count > 0);

  return (
    <main className="min-h-screen bg-background">
      <section className="relative overflow-hidden px-6 py-space-48 text-center">
        <HeroShapes />
        <div className="relative mx-auto max-w-2xl">
          <h1 className="font-heading text-display-small text-on-background sm:text-display-medium">
            Find your next <span className="text-primary">favorite</span> event
          </h1>
          <p className="mt-space-16 text-body-large text-on-surface-variant">
            Browse what&apos;s happening near you and grab your tickets in minutes.
          </p>
          <Link
            href="/events"
            className="mt-space-32 inline-flex min-h-11 items-center rounded-radius-sm bg-primary px-6 text-label-large text-on-primary"
          >
            Browse events
          </Link>
        </div>
      </section>

      <section className="px-6 pb-space-48">
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-space-16 sm:gap-space-24">
          <div className="rounded-radius-md bg-surface-container p-space-24 text-center sm:p-space-32">
            <p className="font-heading text-display-small text-primary">
              <CountUp value={eventCount} />
            </p>
            <p className="mt-space-8 text-label-large text-on-surface">Upcoming events</p>
          </div>
          <div className="rounded-radius-md bg-surface-container p-space-24 text-center sm:p-space-32">
            <p className="font-heading text-display-small text-primary">
              <CountUp value={categories.length} />
            </p>
            <p className="mt-space-8 text-label-large text-on-surface">Categories to explore</p>
          </div>
        </div>
      </section>

      {soon.length > 0 && (
        <section className="px-6 pb-space-48" aria-labelledby="soon-heading">
          <div className="mx-auto max-w-5xl">
            <div className="mb-space-16 flex items-end justify-between gap-space-16">
              <h2 id="soon-heading" className={SECTION_HEADING}>
                Happening soon
              </h2>
              <Link href="/events" className={SEE_ALL}>
                See all →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-space-16 sm:grid-cols-2 lg:grid-cols-3">
              {soon.map((event) => (
                <EventCard key={event.event_id} event={event} />
              ))}
            </div>
          </div>
        </section>
      )}

      {categoryTiles.length > 0 && (
        <section className="px-6 pb-space-48" aria-labelledby="categories-heading">
          <div className="mx-auto max-w-5xl">
            <h2 id="categories-heading" className={`mb-space-16 ${SECTION_HEADING}`}>
              Browse by category
            </h2>
            <ul className="grid grid-cols-2 gap-space-16 sm:grid-cols-4">
              {categoryTiles.map((c) => (
                <li key={c.category_id}>
                  <Link
                    href={`/events?category=${c.category_id}`}
                    className="flex h-full min-h-11 flex-col gap-space-4 rounded-radius-md bg-secondary-container p-space-16 text-on-secondary-container transition-transform hover:-translate-y-1 motion-reduce:transition-none"
                  >
                    <span className="text-title-medium">{c.name}</span>
                    <span className="text-body-medium">
                      {c.count} {c.count === 1 ? "event" : "events"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}

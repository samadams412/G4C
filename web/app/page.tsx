import Link from "next/link";
import { getCategories, getEvents } from "@/lib/api";
import CountUp from "./CountUp";
import HeroShapes from "./HeroShapes";

export default async function Home() {
  let eventCount = 0;
  let categoryCount = 0;
  try {
    const [{ total }, categories] = await Promise.all([getEvents(), getCategories()]);
    eventCount = total;
    categoryCount = categories.length;
  } catch {
    // stats are decorative; keep the hero working even if the API is down
  }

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
        <div className="mx-auto grid max-w-3xl gap-space-24 sm:grid-cols-2">
          <div className="rounded-radius-md bg-surface-container p-space-32 text-center">
            <p className="font-heading text-display-small text-primary">
              <CountUp value={eventCount} />
            </p>
            <p className="mt-space-8 text-label-large text-on-surface">Events live now</p>
          </div>
          <div className="rounded-radius-md bg-surface-container p-space-32 text-center">
            <p className="font-heading text-display-small text-primary">
              <CountUp value={categoryCount} />
            </p>
            <p className="mt-space-8 text-label-large text-on-surface">Categories to explore</p>
          </div>
        </div>
      </section>
    </main>
  );
}

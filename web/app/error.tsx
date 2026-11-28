"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto flex max-w-md flex-col items-center gap-space-16 text-center">
        <h1 className="font-heading text-headline-large text-on-background">Something went wrong</h1>
        <p className="text-body-large text-on-surface-variant">
          We couldn&apos;t load this page. Try again, or head back home.
        </p>
        <div className="flex gap-space-8">
          <button
            onClick={reset}
            className="rounded-radius-sm bg-primary px-6 text-label-large text-on-primary"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-radius-sm border border-outline px-6 text-label-large text-secondary"
          >
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}

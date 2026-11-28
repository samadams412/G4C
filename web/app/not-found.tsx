import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto flex max-w-md flex-col items-center gap-space-16 text-center">
        <h1 className="font-heading text-headline-large text-on-background">Page not found</h1>
        <p className="text-body-large text-on-surface-variant">
          That page doesn&apos;t exist. The link may be old or mistyped.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-radius-sm bg-primary px-6 text-label-large text-on-primary"
        >
          Go home
        </Link>
      </div>
    </main>
  );
}

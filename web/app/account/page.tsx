import Link from "next/link";
import { cookies } from "next/headers";
import { getMyOrders, type MyOrder } from "@/lib/api";
import { formatEventDateTime } from "@/lib/format";
import { getSessionUser } from "@/lib/session";

function OrderCard({ order, past }: { order: MyOrder; past: boolean }) {
  return (
    <li
      className={`flex flex-col gap-space-8 rounded-radius-md p-space-16 sm:flex-row sm:items-start sm:justify-between ${
        past ? "bg-surface-container-low" : "bg-surface-container"
      }`}
    >
      <div className="flex min-w-0 flex-col gap-space-4">
        <Link
          href={`/events/${order.event_id}`}
          className={`font-heading text-title-large hover:underline ${past ? "text-on-surface-variant" : "text-on-surface"}`}
        >
          {order.event_title}
        </Link>
        <p className="text-body-medium text-on-surface">{formatEventDateTime(order.start_time)}</p>
        <p className="text-body-medium text-on-surface-variant">{order.venue_name}</p>
        <p className="text-label-large text-on-surface-variant">
          {order.ticket_count} ticket{order.ticket_count === 1 ? "" : "s"} · ${order.total_amount.toFixed(2)}
        </p>
      </div>
      <span
        className={`self-start whitespace-nowrap rounded-radius-full px-3 py-1 text-label-medium ${
          past ? "bg-surface-variant text-on-surface-variant" : "bg-success-container text-on-success-container"
        }`}
      >
        {past ? "Attended" : "Confirmed"}
      </span>
    </li>
  );
}

export default async function AccountPage() {
  const user = await getSessionUser();
  const token = cookies().get("session")?.value;

  let orders: MyOrder[] | null = null;
  try {
    orders = token ? await getMyOrders(token) : [];
  } catch {
    // shown as an inline error below
  }

  const now = Date.now();
  const upcoming = orders?.filter((o) => new Date(o.start_time).getTime() >= now) ?? [];
  const past = orders?.filter((o) => new Date(o.start_time).getTime() < now).reverse() ?? [];

  return (
    <main className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-2 font-heading text-headline-large text-on-background">Hi, {user?.first_name ?? "there"}</h1>
        <p className="mb-8 text-body-large text-on-surface-variant">Your tickets</p>

        {orders === null ? (
          <p className="rounded-radius-md bg-error-container p-space-24 text-title-medium text-on-error-container">
            Couldn&apos;t load your tickets right now. Please try again shortly.
          </p>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center gap-space-16 rounded-radius-md bg-surface-container-low p-space-32 text-center">
            <p className="text-title-medium text-on-surface-variant">You don&apos;t have any tickets yet.</p>
            <Link
              href="/events"
              className="inline-flex min-h-11 items-center justify-center rounded-radius-sm bg-primary px-4 py-2 text-label-large text-on-primary"
            >
              Browse events
            </Link>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <ul className="flex flex-col gap-space-16">
                {upcoming.map((o) => (
                  <OrderCard key={o.order_id} order={o} past={false} />
                ))}
              </ul>
            )}
            {past.length > 0 && (
              <>
                <h2 className="mb-space-16 mt-space-32 font-heading text-title-large text-on-surface-variant">Past</h2>
                <ul className="flex flex-col gap-space-16">
                  {past.map((o) => (
                    <OrderCard key={o.order_id} order={o} past />
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}

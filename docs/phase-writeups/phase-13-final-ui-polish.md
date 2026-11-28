# Phase 13: Final UI polish

Final pass before submission: fix the bugs from the audit, finish the purchase
flow with a "My tickets" page, and tighten adaptability and accessibility. Branch
`final-ui-polish`, stacked on `home-motion-pass` (#22), which already contains
`auth-migration` (#21). No schema, seed, Stripe server or CI changes.

## What changed

One commit per item, in this order:

| # | Commit | What |
|---|---|---|
| 1 | `fix: render event dates in America/Chicago…` | New `web/lib/format.ts` with `formatEventDate` / `formatEventDateTime`, used on cards, detail and account |
| 2 | `feat: make nav fit phones…` | Nav fits at 360px without a menu. Public Sans `label-large` links, 44px targets, `radius-sm` Register button, 1px `outline-variant` border, avatar links to `/account` (name hidden below `sm`) |
| 3 | `feat: show the charged price, spots left and a success card…` | One price (the minimum, which is what the API charges), "N spots left", and a "You're going!" card with qty, total and a "View my tickets" button |
| 4 | `feat: list the signed-in user's completed orders…` | API `GET /orders` (auth, own Completed orders only), web proxy `GET /api/orders`, and `/account` order cards: upcoming first, "Past" below, empty state |
| 5 | `feat: add a shared focus ring and 44px minimum tap targets` | `@layer base` in `globals.css`. Removed the per-input focus classes it duplicates |
| 6 | `feat: scroll filter chips in one row on phones…` | One swipeable chip row below `sm`, wrapping at `sm+`. Cards in a grid row are equal height |
| 7 | `fix: hide past events and count events from the API total` | `getEvents()` sends `from=<today in Chicago>` and returns `total`. Home shows 104, not a capped 100 |
| 8 | `style: move home page to type, spacing and radius tokens` | No more `rounded-3xl`, `text-5xl`, `p-8`, `py-24`, or serif-bold controls |
| 9 | `feat: add branded not-found and error pages and an app icon` | `app/not-found.tsx`, `app/error.tsx`, `app/icon.svg` |
| 11 | `feat: open the card payment method by default` | `PaymentElement` accordion with `defaultCollapsed: false`. Nothing else in checkout changed |
| 12 | `fix: hide draft events and redirect signed-in users…` | Draft events 404. `/login` and `/register` redirect to `/events` when signed in |
| 10 | `feat: two-column event detail…` | At `lg+`, info on the left and a sticky Tickets panel (360px) on the right. Below `lg` the page is unchanged |

Docs: `docs/THEMING.md` (where to change colors, fonts, type, spacing and radius)
and `scripts/make-submission-zip.sh`.

## Decisions

- **Time zone.** The web container runs in UTC and browsers run in local time,
  so `toLocaleString(undefined)` gave different text on the server and the client.
  That caused the React #425/#422 hydration error on every `/events` load (25 of
  100 cards changed day) and showed wrong times on the detail page (9:08 PM came
  out as 3:08 AM). Every event is in the San Antonio area, so one fixed zone is
  correct for this data.
- **Only Drafts 404, not every non-Published status.** Completed and Canceled events
  stay viewable, with their status chip and no purchase panel. The new "Past"
  section on `/account` links to Completed events, and 404ing them would break
  those links.
- **`GET /orders` shows Completed orders only.** Pending orders are abandoned
  checkouts and Refunded ones are failed payments, so neither is a ticket the user
  holds. Ownership comes only from the JWT's `user_id`, and there's no parameter
  to override it.
- **No success color in the system.** The success card reuses Phase 10's "Done"
  mapping: `surface-container-highest` with a 2px `primary` border. `primary-container`
  is too close in hue to `error-container`.
- **Order status chip** uses `surface-variant`, the same role as the event status
  chip. Each order shows "Confirmed", or "Attended" for past events.
- **Stat numbers keep Fraunces.** They use the `display-small` tier, and the README
  puts Display in Fraunces. The labels under them moved to Public Sans.
- **The account page calls the API directly from the server component.** The
  `/api/orders` proxy was added as asked and matches `/api/orders/[id]`, but no page
  uses it yet.
- **Favicon.** `app/icon.svg` makes Next emit `<link rel="icon">`, so browsers stop
  requesting `/favicon.ico`. Chrome's network log shows only `/icon.svg` (200). A
  direct `curl /favicon.ico` still returns 404.

## Verification

After every item: `npx tsc --noEmit` and `npm run build` in `web/` both passed.
`npm run build` in `api/` passed after item 4. Each item was checked in Chrome at
360 and 1280px against `next start` (production build).

- **Hydration:** `/events` and `/` reloaded with no React errors. Before this
  phase, `/events` logged #425 and #422 on every load.
- **Times:** event 1014 shows "Tuesday, December 1, 2026 at 9:08 PM" (stored as
  `2026-12-02T03:08Z`).
- **Order isolation:** tokens were signed for `attendee@eventify.dev` and
  `sam@gmail.com`. Each `GET /orders` returned exactly that user's Completed order
  ids from the database, and nothing else. With no token, the endpoint returns 401.
- **Final pass on the rebuilt Docker `web` container (port 3100):**
  1. Registered a new user and landed on `/events` logged in.
  2. `/account` showed the empty state.
  3. The Comedy filter showed 16 cards, all Comedy.
  4. Opened event 1179 and reserved 2. The two-column layout showed, with Card
     already open.
  5. Paid with 4242. "Confirming…" showed, then "You're going! 2 tickets
     confirmed · $48.44 total".
  6. "View my tickets" opened `/account` and listed the order.
  7. Logged out, clicked Reserve, and was sent to `/login?next=/events/1179`.
     Logging in returned to `/events/1179`. `/account` still listed the order.
- **Console:** across the whole final pass, the only message was Stripe's
  "You may test your Stripe.js integration over HTTP" warning, which is expected
  on localhost.
- **Adaptability:** `/`, `/events`, `/events/1179`, `/account`, `/nope` and
  `/events/1004` were measured at 360, 768, 1280 and 1920px. None has horizontal
  overflow. Nav controls, buttons, inputs, selects and chips are all at least 44px
  tall. The remaining smaller targets are inline text links: order titles (28px)
  and in-sentence links.
- Measured in same-origin iframes at exact widths, because the Chrome window was
  maximized and couldn't be resized.

### Not exercised

- **Sold-out state:** no seeded event is sold out, and the seeds weren't changed.
- **Declined-card path:** e.g. `4000 0000 0000 0002`.
- **`app/error.tsx`:** every data fetch already catches its own errors, so nothing
  reaches it. It builds but wasn't rendered.
- **Reduced motion:** the hero and count-up code didn't change. Only their classes
  did.
- **Screen reader:** no pass with one.

## Known limitations (worth saying in the write-up)

- **Time zone is hard-coded** to `America/Chicago` (`web/lib/format.ts`). It's
  correct for the seed data, but a per-venue zone would be needed elsewhere.
- **No sold-out event in the seed data**, so the sold-out state can't be shown live.
- **No dark mode.** `tokens.json` has dark values, but only light is wired up.
- **No ticket tiers.** There's a single price per event, the lowest existing
  ticket price, because that's what the API charges.
- **"Spots left" counts unexpired and expired Reserved tickets** until they're
  cleaned up. That's API logic and was left alone.
- **Event list cap.** `/events` shows at most 100 events (the API's page cap); the
  home count uses the true total.
- **Payment Element** still offers Bank and Klarna under Card. That's set by the
  server-side PaymentIntent, which wasn't changed.

## Local side effects

- **`.env`:** `STRIPE_WEBHOOK_SECRET` was updated to match the current
  `stripe listen` secret, and the api container was recreated. Without it, payments
  stay Pending.
- **Test data:**
  - Throwaway user `finalpass-1127@example.test`, with one Completed order
    (2 tickets, event 1179).
  - Two more Completed orders on `attendee@eventify.dev` (event 1050).
- **`web/.env.local`** was created for local `next start`. It's gitignored.

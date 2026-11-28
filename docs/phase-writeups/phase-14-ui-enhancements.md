# Phase 14: UI enhancements

A second pass after Phase 13, aimed at the parts of the app the demo video shows
most: browsing, the home page, checkout and the theme. Branch `ui-enhancements`,
stacked on `final-ui-polish` (#23). No schema, seed, Stripe server, payment
polling or CI changes.

## What changed

| Commit | What |
|---|---|
| `feat: include venue, lowest price and tickets taken in the event list` | `GET /events` now also returns `venue_name`, `venue_city`, `min_price` and `tickets_taken`. These are read-only subqueries, using the same rules as the detail page |
| `feat: add event search and keep filters in the URL` | Search box, plus `?category=` and `?q=` in the URL. Back from an event restores the filters. A preselected chip scrolls into view on phones. Result count line. "No events match" empty state with **Clear filters** |
| `fix: match search terms at the start of words` | "art" finds "Modern Art Showcase", not "St**art**up". Every typed word has to match |
| `feat: show venue, starting price and low availability on event cards` | Venue · city, "From $X", and an "Only N left" (tertiary) or "Sold out" (error) badge |
| `feat: add upcoming events and category tiles to the home page` | "Happening soon" (next 6 events) and "Browse by category" tiles that link to the filtered list. Hero shapes tucked into the corners on phones. Stat tiles side by side on phones |
| `feat: add a ticket quantity stepper and order summary to checkout` | − / + stepper (44px buttons, max 8 or the spots left), a "2 × $24.22 … $48.44" line, and a "N tickets reserved · $total" bar above the card form. "Only N spots left" in tertiary on the detail page |
| `feat: add dark mode from the design tokens with a nav toggle` | All 37 color roles became CSS variables, with light and dark sets generated from `tokens.json`. A pre-paint script follows the OS unless the visitor chooses. Sun/moon toggle in the Nav. Stripe's form reads the live theme |

## Decisions

- **"Only N left", not "Selling fast".** The most-sold seeded event is 23% sold,
  so any percentage threshold would never fire in the demo. A count of 150 spots
  or fewer is honest and badges 3 events (72, 105 and 135 left). The constant is
  `LOW_STOCK` in `web/lib/api.ts`.
- **Filters update with `history.replaceState`, not `router.replace`.** The events
  page is server-rendered with `no-store`, so `router.replace` would refetch all
  events from the API on every keystroke. Next 14.2 syncs `replaceState` into
  `useSearchParams`, so the URL updates with no round-trip.
- **Category tiles use `secondary-container`.** It's the same role as the category
  chips on the cards, so a tile reads as a large chip.
- **Theme is set before React hydrates.** `data-theme` is set by an inline script
  in `<head>`, and the toggle's icon swap is pure CSS (`[[data-theme=dark]_&]`).
  Server and client markup never differ, so there's no hydration warning. `<html>`
  has `suppressHydrationWarning` for the attribute alone.
- **Stripe reads the theme at runtime.** Instead of keeping a second hard-coded
  dark palette, `stripeAppearance()` reads the CSS variables when checkout opens.
  The last hand-copied hex values in `PurchaseTickets.tsx` are gone.
- **The Nav at 360px.** The theme toggle made the logged-out bar too wide, so on
  phones the wordmark drops to `title-medium` and the side gutter to 12px. The bar
  fits exactly at 360 in both states.

## Verification

- `npx tsc --noEmit` and `npm run build` (web) passed after every commit.
  `npm run build` (api) passed after the API commit. Each item was checked in
  Chrome at 360 and 1280 against `next start`.
- **Search and URL filters:**
  - Comedy plus "boerne" gave 5 results at `?category=7&q=boerne`.
  - Opening an event and pressing Back restored "boerne", Comedy and "5 events".
  - "zzz" showed the empty state, and Clear filters reset to all events.
- **Search results:** "art" → 4, "boer" → 10, "comedy night" → 2,
  "new braunfels" → 9, "zzz" → 0.
- **Checkout, both themes:**
  - The stepper stops at 1 and at the maximum, and the summary updates.
  - Light: real 4242 payments ran in Phase 13.
  - Dark: a 4242 payment ran in this phase on event 1077. The card form rendered
    in Stripe's dark theme with the token colors. The "1 ticket reserved · $9.71"
    bar and the "You're going!" card both showed.
- **Dark mode:**
  - The toggle switches theme and persists across reloads.
  - Clearing the saved choice falls back to the OS setting.
  - No hydration warnings.
  - Every text pair passes AA in dark. The lowest is `on-error-container` on
    `error-container` at 4.53:1.
- **Adaptability:** 8 routes × 360/768/1280/1920 × light/dark (64 combinations) on
  the rebuilt Docker `web` container. None has horizontal overflow, and every one
  applied the expected theme.
- **Console:** reloading `/`, `/events?category=7`, `/events/1077` and `/account`
  on the Docker build logged nothing.
- **Test setup:** the dark payment and the logged-in dark checks ran in a
  `credentialless` iframe, signed in as the Phase 13 test user. The browser's own
  session was left alone.

## Known limitations

- **Nav below 360px:** at 320px wide, the logged-out Nav overflows by about 37px.
  360 is the smallest width targeted.
- **The toggle doesn't restyle an open card form.** Switching theme while Stripe's
  card form is open leaves the form in the old theme until checkout reopens.
- **Category counts:** tile counts and "Happening soon" come from the first 100
  upcoming events (the API's page cap). The 104 total is right; a category's count
  can be a few short.
- **Search scope:** it covers title, venue and city, not descriptions or category
  names. The chips cover categories.
- **The browser-tab icon stays light** in dark mode.
- Unchanged from Phase 13: America/Chicago is hard-coded, there's no sold-out event
  in the seed data, there are no ticket tiers, and each event has a single price.

## Local side effects

- **New order:** one more Completed order on `finalpass-1127@example.test`
  (1 ticket, event 1077, $9.71).
- **Theme default:** the OS on this machine is in dark mode, so the app opens dark
  unless the toggle is used.

# Phase 15: Checkout fit and status colors

Fixes the desktop checkout, where the Pay button was hundreds of pixels below the
fold, keeps the Reserve action reachable on phones, and gives the status colors
hues that no longer read as more orange. Branch `checkout-and-color`, stacked on
`ui-enhancements` (#24). No schema, seed, API, Stripe server or payment logic
changes.

## The problem, measured

The key action on every page was measured at 360×740, 768×1024, 1280×720,
1366×768, 1440×900 and 1920×1080. The figure is how far below the fold the
button's bottom edge sat.

- **Before any checkout:** everything was on screen except Reserve on phones,
  which sat 173px below the fold at 360×740.
- **Pay button, before this phase:**

  | Screen | Card form width | Panel height | Pay button |
  |---|---|---|---|
  | 1280×720 | 360px column | 892px | 358px below |
  | 768×1024 | 705px | 680px | 122px below |
  | 360×740 | 297px | 871px | 753px below |

**Causes:**
1. On desktop the card form lived in the 360px side column, so Stripe stacked
   card number, expiry and CVC.
2. Card, Bank and Klarna each took a full accordion row.
3. Stripe's optional "Save my information" (Link) sign-up added about 220px.
4. Nothing scrolled the form into view, and the sticky panel couldn't help
   because it was taller than the screen.

## What changed

| Commit | What |
|---|---|
| `feat: fit checkout on screen with a full-width card form and auto-scroll` | **Full width:** once the card form is open, the panel spans both grid columns on desktop, using `lg:has-[[data-checkout]]:col-span-2`. **Stripe options:** `layout: "tabs"` and `wallets: { link: "never" }`. **Auto-scroll:** a `ResizeObserver` keeps the panel at the top while Stripe's frame grows, for up to 1.5s, and stops as soon as the visitor scrolls or touches the page. The confirmation card scrolls into view the same way |
| `feat: add a get-tickets bar on phones until the tickets panel is in view` | `MobileTicketBar`, below `md` (768px). It shows "From $X" and a **Get tickets** button that scrolls to the panel, and slides away once 60% of the panel is visible. It respects the safe area and reduced motion |
| `feat: give status colors distinct hues and add a success role` | Teal `tertiary`, crimson `error`, a new `success` role. Confirmation card and "Confirmed" chips use `success-container`. Low availability on the detail page is a tertiary badge |
| `docs: sync design-system tokens.css with the new status colors` | Keeps the design system's standalone CSS in line with `tokens.json` |

**Pay button, after:**

| Screen | Pay button |
|---|---|
| 360×740 | 76px above the fold |
| 768×1024 | 220px above |
| 1280×720 | 76px above |
| 1366×768 | 76px above |
| 1920×1080 | 244px above |

On desktop the card form is 151px tall, down from 644px.

## Decisions

- **Hiding Link also removes Bank and Klarna.** In this Stripe account, both of
  those options were Link-powered (the tabs read "Bank: $5 back" and "Klarna:
  Powered by Link"). Turning off Link's sign-up therefore leaves card as the only
  method. Card is the demo path, and this cuts inputs, but it's a visible change.
  Removing `wallets: { link: "never" }` from `CheckoutForm.tsx` brings them back.
- **The ResizeObserver replaced an `onReady` scroll.** Scrolling on Stripe's
  `onReady` fired too early: the frame keeps growing after "ready", and the scroll
  stopped short (Pay 69px below the fold at 360). Re-aiming on each resize for a
  short window fixes that without fighting a visitor who is already scrolling.
- **The `:has()` rule keeps the change inside the client.** `PurchaseTickets`
  already knows the step and the server page doesn't, so the panel widens itself
  through CSS with no prop threading.
- **The phone bar hides at 60%, not "any part visible".** At 360×740 the panel's
  top edge peeks onto the screen while Reserve is still 173px below the fold, so
  "intersecting" was too early.

### Colors

The palette is still M3 Vibrant from the `#B2501B` seed. Primary, secondary, the
surfaces and the outlines are byte-for-byte unchanged.

- **Tool:** Material Color Utilities 0.4.0 (2025 spec, phone platform) reproduces
  all 74 existing values exactly (37 roles × light and dark). It was run from a
  scratch folder through the API's existing `tsx`, so it adds no project
  dependency.
- **Method:** three palettes were overridden in a `DynamicScheme`, so the new
  roles use the same tone rules as the rest.

| Role | Before | After | Why |
|---|---|---|---|
| `tertiary` | amber, hue 78 | teal, hue 195, chroma 32 | Amber sat 35° from primary, so urgency read as more brand orange. At full chroma the teal container was neon cyan; 32 gives a soft aqua |
| `error` | orange-red, hue 32 | crimson, hue 15, chroma 80 | `error-container` (`#F95630`) was almost the same color as `primary-container` (`#FF7A34`). Now `#FB4F66` |
| `success` | (none) | green, hue 145, chroma 40, mapped with the tertiary tone rules | The confirmation card had no role to use |

- **Contrast:** every `on-*` pair is 4.54:1 or better in both themes. Tertiary
  and error text on the Tickets panel are 5.2:1 or better.
- **Pairing rule:** `on-surface` on `success-container` in dark is 1.05:1, so text
  on success surfaces must use `on-success-container` (the paired role), as the
  README already says.
- **Badge, not text color:** in dark mode the 2025 spec makes `tertiary` nearly
  white (`#E3FFFD`), so "Only N spots left" became a `tertiary-container` badge
  rather than colored text. It reads teal in both themes and matches the cards.

## Verification

- `npx tsc --noEmit` and `npm run build` (web) passed after every commit. Each
  change was checked in Chrome at phone and desktop widths.
- **Pay-button measurements:** the "after" table, taken in visible frames.
  - Hidden frames under-report: Chrome throttles them, and Stripe loads the Link
    box late.
- **Real 4242 payments:**
  - 1280×720, dark, `next start`: confirmation card on screen.
  - 360×740, light, rebuilt Docker container:
    - The bar showed at load, and Get tickets scrolled to the panel.
    - After Reserve, the whole form was on screen.
    - After paying, the green "You're going!" card was on screen.
- **Adaptability:** 6 routes × 4 widths × 2 themes (48 combinations) on the Docker
  build. No horizontal overflow, and the theme was applied in every one.
- **Console:** `/`, `/events/1147` and `/account` reloaded clean. The only message
  in the session was Stripe's HTTP-on-localhost warning.

## Known limitations

- **Card only:** Bank and Klarna are no longer offered (see Decisions).
- **Hero shapes:** the teal ones are faint in light mode at their 30% opacity.
  They add variety rather than draw attention.
- **Spots-left count:** after a purchase, "Only N spots left" can lag by one until
  the page reloads.
- **Mockups:** `docs/eventify-mockups/tokens.css` still has the old amber and
  orange-red. The mockups are a historical reference and weren't updated.

## Local side effects

- **Test orders:** two more Completed orders on `finalpass-1127@example.test`
  (event 1002 at $40.40, event 1147 at $86.98).
- **Pending reservations:** about 10 abandoned ones from the layout measurements,
  mostly on event 1002. They free their spots when they expire.

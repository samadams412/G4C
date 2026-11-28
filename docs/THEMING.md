# Theming Eventify

Almost all styling is configured in one file: **`web/tailwind.config.js`**.
Components never use raw colors, pixel sizes or font names. They use token
classes such as `bg-primary`, `text-title-large`, `p-space-16` and
`rounded-radius-md`, and each class is defined once in that config. Change a
value there, rebuild, and it changes everywhere.

Two smaller files cover what Tailwind can't: `web/app/layout.tsx` loads the font
files, and `web/app/globals.css` holds the shared focus ring and tap-target size.
Two places need hex values copied in by hand (see the last section).

The values come from the design system in `docs/eventify-design-system/`
(`tokens.json`, `README.md`). It's a Material Design 3 palette generated from one
seed color, `#B2501B`, with the Vibrant scheme.

## Where each thing lives

| To change | Edit | Example class |
|---|---|---|
| Colors (the whole theme) | `web/tailwind.config.js` → `theme.extend.colors` | `bg-primary`, `text-on-surface` |
| Font families | `web/app/layout.tsx` (which fonts load) and `tailwind.config.js` → `fontFamily` | `font-heading`, `font-body` |
| Type scale | `tailwind.config.js` → `fontSize` | `text-headline-large` |
| Spacing | `tailwind.config.js` → `spacing` | `p-space-16`, `gap-space-24` |
| Corner radius (shape) | `tailwind.config.js` → `borderRadius` | `rounded-radius-md` |
| Focus ring, minimum tap target | `web/app/globals.css` | applies automatically |
| Stripe card form colors | `web/app/events/[id]/PurchaseTickets.tsx` → `STRIPE_APPEARANCE` | hex, by hand |

## Colors

Each M3 role has a base color, an `on-` color for text on top of it, and a
`-container` variant. Components only use roles, so changing a role recolors
every button, chip and card that uses it.

```js
// web/tailwind.config.js
colors: {
  primary: "#9D3D00",              // main buttons, links, focus ring
  "on-primary": "#FFF0EA",         // text on primary buttons
  "primary-container": "#FF7A34",  // selected filter chip
  "secondary-container": "#FFC6A1",// category chips
  "tertiary-container": "#FDB324", // "Confirming payment" state
  "error-container": "#F95630",    // errors, sold out
  background: "#FFF4F0",
  "surface-container": "#FFE3D2",  // cards
  "surface-container-high": "#FFDCC6", // tickets panel
  outline: "#9F6B48",              // input and chip borders
  // ...37 roles in total
},
```

To re-theme the whole app, generate a new scheme from a different seed color
(for example with the Material Theme Builder) and paste the new values over
these keys. Keep each `on-*` value paired with its own base color: the pairs are
what keep text contrast at WCAG AA.

## Fonts

```js
// web/app/layout.tsx: which Google fonts are downloaded and self-hosted
const fraunces = Fraunces({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const publicSans = Public_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans" });
```

```js
// web/tailwind.config.js: what the font classes point to
fontFamily: {
  heading: ["var(--font-display)", "Georgia", "serif"],       // headings
  body: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"], // everything else
},
```

To swap a font, change the import in `layout.tsx` and keep the same `variable`
name. Nothing else needs to change.

## Type scale

The scale follows M3's five tiers. Each entry sets the size, line height and
weight together.

```js
// web/tailwind.config.js
fontSize: {
  "display-small": ["36px", { lineHeight: "44px", fontWeight: "600" }],
  "headline-large": ["32px", { lineHeight: "40px", fontWeight: "600" }],
  "title-large": ["22px", { lineHeight: "28px", fontWeight: "500" }],
  "body-large": ["16px", { lineHeight: "24px", fontWeight: "400" }],
  "label-large": ["14px", { lineHeight: "20px", fontWeight: "500" }],
  // ...15 sizes in total
},
```

## Spacing and shape

```js
// web/tailwind.config.js
spacing: {
  "space-4": "4px", "space-8": "8px", "space-12": "12px", "space-16": "16px",
  "space-24": "24px", "space-32": "32px", "space-48": "48px",
},
borderRadius: {
  "radius-sm": "8px",     // buttons, text fields
  "radius-md": "12px",    // cards
  "radius-lg": "16px",    // tickets panel
  "radius-full": "999px", // chips, avatar
},
```

For example, changing `radius-sm` to `"0px"` gives every button and input square
corners, and changing it to `"999px"` makes them all pills.

## Interaction states

```css
/* web/app/globals.css */
@layer base {
  :where(a, button, input, select, textarea, [tabindex]):focus-visible {
    outline: 2px solid theme("colors.primary");
    outline-offset: 2px;
  }
  button, select, input:not([type="checkbox"]):not([type="radio"]) {
    min-height: 44px;
  }
}
```

The focus ring reads `primary` from the config, so it follows a color change
automatically.

## The two places that need manual updates

- **Stripe's card form** (`STRIPE_APPEARANCE` in `PurchaseTickets.tsx`) renders
  inside Stripe's own iframe, so it can't read Tailwind classes or CSS variables.
  Its four colors and its radius are copied as hex and pixel values, with a
  comment naming each token.
- **The browser-tab icon** (`web/app/icon.svg`) uses the `primary` and
  `primary-container` hex values.

## Layout

There are no layout tokens. Page widths (`max-w-3xl`, `max-w-5xl`) and the
breakpoints where grids change (`sm:`, `lg:`) are set on each page with
Tailwind's defaults. For example, the events grid goes 1 → 2 → 3 columns in
`web/app/events/EventsList.tsx`, and event detail switches to two columns at
`lg` in `web/app/events/[id]/page.tsx`.

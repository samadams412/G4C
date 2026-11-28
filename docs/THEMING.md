# Theming Eventify

Styling is configured in two files:

- **`web/app/globals.css`** holds the color values, as one light set and one dark
  set of CSS variables.
- **`web/tailwind.config.js`** holds everything else: the type scale, spacing,
  radius and fonts. It also maps each color class to its variable.

Components never use raw colors, pixel sizes or font names. They use token
classes such as `bg-primary`, `text-title-large`, `p-space-16` and
`rounded-radius-md`. Change a value in one of those two files, rebuild, and it
changes everywhere, in both themes.

`web/app/layout.tsx` loads the font files. Only the browser-tab icon has colors
copied in by hand (see the last section).

The values come from the design system in `docs/eventify-design-system/`
(`tokens.json`, `README.md`). It's a Material Design 3 palette generated from one
seed color, `#B2501B`, with the Vibrant scheme.

## Where each thing lives

| To change | Edit | Example class |
|---|---|---|
| Colors, light and dark | `web/app/globals.css` → the `:root` (light) and `[data-theme="dark"]` variable blocks | `bg-primary`, `text-on-surface` |
| Add or rename a color role | `tailwind.config.js` → `colors` (maps class name → variable) | |
| Default theme / toggle | `web/app/layout.tsx` (`THEME_SCRIPT`), `web/app/ThemeToggle.tsx` | |
| Font families | `web/app/layout.tsx` (which fonts load) and `tailwind.config.js` → `fontFamily` | `font-heading`, `font-body` |
| Type scale | `tailwind.config.js` → `fontSize` | `text-headline-large` |
| Spacing | `tailwind.config.js` → `spacing` | `p-space-16`, `gap-space-24` |
| Corner radius (shape) | `tailwind.config.js` → `borderRadius` | `rounded-radius-md` |
| Focus ring, minimum tap target | `web/app/globals.css` | applies automatically |
## Colors

Each M3 role has a base color, an `on-` color for text on top of it, and a
`-container` variant. Components only use roles, so changing a role recolors
every button, chip and card that uses it.

The values live in `globals.css` as space-separated RGB, once for light and once
for dark:

```css
/* web/app/globals.css */
:root {
  color-scheme: light;
  --primary: 157 61 0;              /* #9D3D00, main buttons, links, focus ring */
  --on-primary: 255 240 234;        /* text on primary buttons */
  --secondary-container: 255 198 161; /* category chips and tiles */
  --tertiary-container: 176 248 245; /* teal: "Only N left", payment pending */
  --error-container: 251 79 102;    /* crimson: errors, sold out */
  --success-container: 192 250 181; /* green: "You're going!", Confirmed chips */
  --background: 255 244 240;
  --surface-container: 255 227 210; /* cards */
  /* ...37 roles */
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --primary: 255 145 92;            /* #FF915C */
  --background: 28 9 0;
  /* ...the same 37 roles, dark values */
}
```

Tailwind turns each role into classes by pointing at the variable:

```js
// web/tailwind.config.js
colors: {
  "primary": "rgb(var(--primary) / <alpha-value>)",
  "surface-container": "rgb(var(--surface-container) / <alpha-value>)",
  // ...
},
```

Both sets are generated from `docs/eventify-design-system/tokens.json`. To
re-theme the whole app, generate a new scheme from a different seed color (for
example with the Material Theme Builder) and replace the numbers in both blocks.
Keep each `on-*` value paired with its own base color: the pairs are what keep
text contrast at WCAG AA. Every text pair checks out at AA in both themes.

## Dark mode

- **Default:** visitors get the theme their OS asks for.
- **Toggle:** the sun/moon button in the nav switches theme and saves the choice
  in `localStorage`.
- **No flash:** a tiny script in `layout.tsx` sets `data-theme` on `<html>` before
  the first paint, so dark devices never see a light page first.
- **Stripe form:** Stripe's card form can't read the page's CSS, so
  `PurchaseTickets.tsx` reads the current variables when checkout opens and
  passes them to Stripe. It follows the theme with no extra hex values to keep
  in sync.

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
    outline: 2px solid rgb(var(--primary));
    outline-offset: 2px;
  }
  button, select, input:not([type="checkbox"]):not([type="radio"]) {
    min-height: 44px;
  }
}
```

The focus ring uses the `--primary` variable, so it follows color and theme
changes automatically.

## The one place that needs a manual update

**The browser-tab icon** (`web/app/icon.svg`) is a static file, so it has the
light `primary` and `primary-container` hex values written into it.

## Layout

There are no layout tokens. Page widths (`max-w-3xl`, `max-w-5xl`) and the
breakpoints where grids change (`sm:`, `lg:`) are set on each page with
Tailwind's defaults. For example, the events grid goes 1 → 2 → 3 columns in
`web/app/events/EventsList.tsx`, and event detail switches to two columns at
`lg` in `web/app/events/[id]/page.tsx`.

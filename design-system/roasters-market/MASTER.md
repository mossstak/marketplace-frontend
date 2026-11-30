# Roaster's Market — Design System (MASTER)

> Source of truth for every page. Page-specific overrides live in `design-system/roasters-market/pages/<page>.md` and win over this file when present.
> Implemented in `src/app/globals.css` (tokens) and `src/app/layout.tsx` (fonts). Components must use **semantic tokens**, never raw hex.

Product: two-sided specialty-coffee marketplace (buyers discover roasts; roasters sell; admins moderate).
Audience: coffee connoisseurs of every age and ability, browsing on phones and desktops.
Accessibility target: **WCAG 2.2 AA everywhere; AAA (7:1) for body text, prices and numbers.**

---

## 1. UI Style — "Warm Editorial Roastery"

Calm, warm, content-first. Think a printed specialty-coffee menu: cream paper, espresso ink, one cherry-red accent.

- Flat surfaces with soft, warm shadows (no glassmorphism, no neon, no gradients behind text).
- Serif display headings for character; a hyperlegible sans for everything users read or compare (body, labels, prices, numbers, dates, IDs).
- Generous whitespace, 8 px rhythm, rounded-but-not-bubbly corners (6–12 px).
- Imagery (bag shots, roaster photos) carries the color; UI chrome stays neutral.
- Light and dark themes designed together ("Crema" / "Roasted").

---

## 2. Color Palette

### 2.1 Semantic tokens

| Token (`bg-*`, `text-*`) | Light "Crema" | Dark "Roasted" | Use |
|---|---|---|---|
| `background` | `#FAF7F2` | `#17110D` | Page canvas |
| `foreground` | `#241A13` | `#F5EFE7` | Body text, headings, prices |
| `card` | `#FFFFFF` | `#221A15` | Cards, panels, modals |
| `card-foreground` | `#241A13` | `#F5EFE7` | Text on cards |
| `primary` | `#3B2416` (Espresso) | `#F0DCC4` (Latte) | Primary buttons, selected states |
| `primary-foreground` | `#FFFFFF` | `#17110D` | Text on primary |
| `secondary` | `#F3EDE4` | `#2E241D` | Secondary buttons, app shell |
| `secondary-foreground` | `#241A13` | `#F5EFE7` | Text on secondary |
| `muted` | `#F1EAE0` | `#2E241D` | Subtle fills, inputs, chips |
| `muted-foreground` | `#5C4F45` | `#C4B5A6` | Secondary text, captions, meta |
| `accent` | `#EDE3D6` | `#352A22` | Hover fills |
| `cherry` (brand accent) | `#A1301F` | `#F2896B` | Links, prices, active nav, focus ring |
| `crema` (highlight) | `#8A5A14` | `#E2B565` | Ratings, tasting notes, badges |
| `destructive` | `#B3261E` | `#F28B82` | Delete, errors |
| `success` | `#2E6B3F` | `#86C99A` | Paid, verified, delivered |
| `warning` | `#8A5300` | `#E9B860` | Pending, low stock |
| `border` | `#DDD2C4` | `#43362C` | Dividers, card outlines |
| `input` | `#8F7F71` | `#7A6A5C` | Form-control borders (≥3:1 non-text) |
| `ring` | `#A1301F` | `#F2896B` | Focus outline |

### 2.2 Neutral "Roast" scale
The Tailwind `stone / zinc / gray / neutral / slate` scales are re-mapped to this one warm scale, so every legacy class stays on-brand.

| 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|
| `#FAF7F2` | `#F3EDE4` | `#E6DDD1` | `#D2C5B6` | `#A8998A` | `#73655A` | `#5C4F45` | `#45392F` | `#2E241D` | `#221A15` | `#17110D` |

Rule: on light surfaces text uses **500 or darker**; on dark surfaces text uses **400 or lighter**.

### 2.3 Verified contrast (WCAG)

| Pair | Ratio | Level |
|---|---|---|
| foreground / background (light) | 15.95 | AAA |
| muted-foreground / background (light) | 7.39 | AAA |
| muted-foreground / muted (light) | 6.61 | AA (AAA large) |
| cherry / background (light) | 6.64 | AA |
| white / cherry button | 7.10 | AAA |
| white / primary button | 14.48 | AAA |
| crema / background (light) | 5.53 | AA |
| success / background (light) | 5.97 | AA |
| destructive / background (light) | 6.12 | AA |
| stone-500 / white | 5.62 | AA |
| input border / white | 3.86 | Non-text AA |
| foreground / background (dark) | 16.38 | AAA |
| muted-foreground / card (dark) | 8.57 | AAA |
| cherry / card (dark) | 6.98 | AA |
| crema / card (dark) | 8.99 | AAA |
| primary-fg / primary (dark) | 14.02 | AAA |

Status color is **never the only signal**. Always pair it with a text label and/or icon.

---

## 3. Typography

| Role | Font | Why |
|---|---|---|
| Display / headings (h1–h3, card titles, logo) | **Fraunces** (variable serif, opsz) | Warm, crafted, coffee-menu character |
| Body, UI, labels, **numbers, prices, dates, small text** | **Atkinson Hyperlegible Next** | Designed by the Braille Institute for low-vision readers; unambiguous 0/O, 1/l/I, 5/S, 8/B |
| Codes / IDs (order #, Stripe IDs) | **Atkinson Hyperlegible Mono** | Same legibility, fixed width |

Google Fonts are loaded through `next/font/google` (self-hosted, `display: swap`).

### Type scale (rem / px)

| Token | Size | Line height | Use |
|---|---|---|---|
| `text-xs` | 0.8125 / **13** | 1.25rem | Minimum size anywhere (badges, captions, meta) |
| `text-sm` | 0.875 / 14 | 1.375rem | Secondary UI, table cells |
| `text-base` | 1 / 16 | 1.6 | Body (mobile minimum for paragraphs and inputs) |
| `text-lg` | 1.125 / 18 | 1.6 | Lead paragraphs, product prices in lists |
| `text-xl` | 1.25 / 20 | 1.4 | Card titles |
| `text-2xl` | 1.5 / 24 | 1.3 | Section titles |
| `text-3xl` | 1.875 / 30 | 1.2 | Page titles (mobile) |
| `text-4xl+` | 2.25+ / 36+ | 1.1 | Hero / page titles (desktop) |

### Rules
- **Nothing below 13 px.** Arbitrary sizes such as `text-[9px]`, `text-[10px]` and `text-[11px]` are banned.
- **Prices and numbers:** always the sans (Atkinson), `tabular-nums`, weight 600–700, `text-foreground` or `text-cherry`, never on a tinted/photo background without a solid chip. Format as `£12.50`, with a currency symbol and always 2 decimals.
- Headings: Fraunces 600–700, `text-wrap: balance`, letter-spacing −0.01em. Never set long paragraphs in Fraunces.
- Body line-height 1.6; paragraph measure ≤ 70ch (`max-w-prose`).
- Placeholder text uses `muted-foreground` at full opacity (never `/60`), and is never the only label.
- Uppercase is only for ≤ 3-word eyebrow labels, with `tracking-wide`.

---

## 4. Spacing Scale (8 px rhythm, 4 px half-steps)

| Token | px | Tailwind | Typical use |
|---|---|---|---|
| `space-0.5` | 2 | `0.5` | Icon nudge |
| `space-1` | 4 | `1` | Icon ↔ label gap |
| `space-2` | 8 | `2` | Chip padding, tight stacks |
| `space-3` | 12 | `3` | Input padding-x, list gaps |
| `space-4` | 16 | `4` | Card padding (mobile), page gutter |
| `space-6` | 24 | `6` | Card padding (desktop), grid gap |
| `space-8` | 32 | `8` | Between groups |
| `space-12` | 48 | `12` | Section padding |
| `space-16` | 64 | `16` | Hero / major sections |
| `space-24` | 96 | `24` | Landing section breaks |

Containers: `max-w-7xl` (catalog, dashboards), `max-w-3xl` (forms, checkout), `max-w-prose` (blog). Page gutter `px-4 sm:px-6 lg:px-8`.
Radius: `rounded-md` 6 px (inputs, small buttons), `rounded-lg` 8 px (buttons, cards), `rounded-xl` 12 px (panels, modals), `rounded-full` (chips, pills, avatars).
Elevation: `shadow-xs` (resting card) → `shadow-md` (hover / dropdown) → `shadow-xl` (modal). Warm-tinted shadows only.
Z-index: content 0 · sticky header 40 · dropdown 50 · modal 100 · toast 1000.

---

## 5. Buttons

All buttons: `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 disabled:cursor-not-allowed`.
Min target **44 × 44 px** for primary actions (h-11), **40 px** for secondary/compact (h-10), never < 24 px.

| Variant | Classes | Use |
|---|---|---|
| Primary | `bg-primary text-primary-foreground hover:bg-primary/90` | One per view: Add to cart, Checkout, Save |
| Accent | `bg-cherry text-white hover:bg-cherry/90` (dark: `text-background`) | Marketing CTA (hero "Shop coffee") |
| Secondary | `bg-secondary text-secondary-foreground border border-border hover:bg-accent` | Cancel, Back, Filters |
| Ghost | `text-foreground hover:bg-accent` | Toolbar, icon buttons |
| Link | `text-cherry underline-offset-4 hover:underline` | Inline navigation |
| Destructive | `bg-destructive text-white hover:bg-destructive/90` | Delete, Refund. Always confirm first |

Sizes: `sm` h-9 px-3 text-sm · `md` h-10 px-4 text-sm · `lg` h-11 px-6 text-base · `icon` size-10 with `aria-label`.
Loading: disable the button, show a spinner icon plus a verb ("Saving…"), and keep the width stable.

---

## 6. Cards

**Product card** (`ProductGrid`)
- `bg-card text-card-foreground border border-border rounded-lg overflow-hidden shadow-xs hover:shadow-md hover:border-foreground/30 transition`.
- Square image (`aspect-square`, `next/image`, `sizes` set, meaningful `alt` = product name).
- Solid origin chip top-left: `bg-primary text-primary-foreground text-sm font-semibold` (solid, so it stays legible on photos).
- Body `p-4`: title (Fraunces `text-xl`, 1 line), roaster meta (`text-sm text-muted-foreground`), divider, roast-level chip + price (`text-lg font-bold tabular-nums text-cherry`).
- The whole card is a single link. Visible focus ring on the card.

**Panel / dashboard card**: `bg-card border border-border rounded-xl p-4 sm:p-6 shadow-xs`. Title in Fraunces `text-xl`, stat numbers in Atkinson `text-3xl font-bold tabular-nums`.

**Roaster card**: logo/avatar 64 px `rounded-full`, company name (Fraunces), location (`text-sm text-muted-foreground`), "View roaster" link.

---

## 7. Search & Filtering

### Search (header `SearchBar`)
- Always visible in the header; `role="search"` form with a visually-hidden `<label>`.
- Input: `h-10 rounded-full bg-card border border-input pl-10 pr-10 text-base sm:text-sm text-foreground placeholder:text-muted-foreground`.
- Leading search icon is `aria-hidden`; the clear button (×) has `aria-label="Clear search"` and is ≥ 24 px.
- Submit on Enter → `/shop?q=…` (deep-linkable). Show "Showing results for "q"" banner with a **Clear search** action.

### Product filtering (`CatalogFilters`)
- Filter bar = card panel. Each control has a **visible label** (`text-sm font-semibold text-foreground`), height 40 px, `text-sm`.
- Controls: Roast level, Roaster, Process, Origin, Price range (min/max, `inputMode="decimal"`), Sort.
- Mobile: collapsed behind a "Filters & sort" toggle (`aria-expanded`, `aria-controls`), with the active-count badge (`min-w-5 h-5 text-xs`).
- **Active filter chips** below the bar: `rounded-full bg-muted border border-border px-3 py-1 text-sm`, each with a 24 px remove button labelled "Remove X filter"; chips wrap (`flex-wrap`), never clip.
- "Clear all" link (cherry) at the end of the chip row.
- Result count announced politely: `<p aria-live="polite">Showing 12 of 34 coffee roasts</p>`.
- Empty state: icon, short reason, **Reset all filters** primary button.
- Filters apply instantly (client-side) and reset pagination to page 1.

---

## 8. Pagination

- Used for the shop catalog (12 items/page) and any list > 20 rows (orders, users).
- `<nav aria-label="Pagination">` containing: **Previous**, numbered pages, **Next**.
- Page buttons: `min-w-10 h-10 rounded-lg text-sm font-semibold tabular-nums border border-border bg-card hover:bg-accent`.
- Current page: `bg-primary text-primary-foreground border-primary` + `aria-current="page"`.
- Previous/Next are disabled (not hidden) at the ends; they have text labels as well as chevron icons.
- Long ranges collapse with an ellipsis: `1 … 4 5 6 … 12`.
- Summary text above or below: "Showing 13–24 of 34".
- Changing page scrolls to the top of the results and keeps filters intact.

---

## 9. Forms & Feedback

- Visible `<label>` for every field (`text-sm font-semibold`), helper text `text-sm text-muted-foreground`, error text `text-sm text-destructive` with an icon, linked via `aria-describedby`.
- Inputs: `h-11 rounded-md bg-card border border-input px-3 text-base sm:text-sm focus-visible:ring-2 ring-ring`.
- Required marker `*` plus "required" in the label's accessible name.
- Status pills: `rounded-full px-2.5 py-0.5 text-xs font-semibold border` + text label (Paid, Shipped, Refunded…).
- Toasts/alerts: `role="status"` (info) or `role="alert"` (error), dismissible, never color-only.
- Confirm all destructive actions (delete product, delete user, refund).

---

## 10. Motion & Interaction

- 150 ms (hover, color), 200–250 ms (dropdown, modal enter), exits ≈ 70% of enter.
- Animate only `opacity` / `transform`; image zoom on card hover ≤ 1.03.
- `prefers-reduced-motion` disables transitions (implemented globally).
- Carousels (`RoasterCarousel`) need visible prev/next buttons and must pause on hover/focus.
- `cursor-pointer` on every clickable element; visible `:focus-visible` outline (2 px `ring`, offset 2).

---

## 11. Accessibility Checklist

- [ ] Text contrast ≥ 4.5:1 (body/prices ≥ 7:1), non-text UI ≥ 3:1, verified in **both** themes
- [ ] No text < 13 px; inputs ≥ 16 px on mobile
- [ ] One `<h1>` per page, sequential heading levels
- [ ] All icon-only buttons have `aria-label`; decorative icons `aria-hidden`
- [ ] All images have meaningful `alt` (product/roaster name) or `alt=""` if decorative
- [ ] Keyboard: every control reachable, logical order, no traps, focus visible and not hidden behind the sticky header
- [ ] Forms: visible labels, inline errors, password managers allowed (no paste blocking)
- [ ] Zoom to 200% without horizontal scroll; responsive at 375 / 768 / 1024 / 1440
- [ ] No emoji as functional icons, only Lucide SVG icons (one consistent stroke)

---

## 12. Anti-patterns to Avoid (coffee marketplace)

1. **Condensed or decorative fonts for prices, numbers, or small text.** Weights, prices and roast dates must be instantly readable.
2. **Text under 13 px**, especially `10px` badges, and tiny legal/meta text.
3. **Low-contrast "aesthetic" beige-on-cream or grey-on-grey text**; translucent text (`text-foreground/60`) for important content.
4. **Placeholder-only labels** in filters, search and checkout.
5. **Color-only status** (a green dot for "verified", red for "refunded") without a text label.
6. **Text over product photos without a solid chip/scrim.**
7. **Hover-only reveals** for price, add-to-cart or roaster info (touch users never see them).
8. **Endless grids without pagination or result counts**, and filters that silently reset on navigation.
9. **Hidden or clipped filter chips**, and "Clear all" placed far from active filters.
10. **Emoji as UI icons** (☕ 🔥) in buttons, nav, or status. Use Lucide icons.
11. **Auto-rotating carousels with no pause**, and parallax/scroll-jacking.
12. **Multiple competing primary CTAs** on one product view.
13. **Generic stock "coffee bean" imagery replacing real product photos**; missing `alt` text.
14. **Dark-mode afterthoughts**: hard-coded `text-black`/`text-white` that vanish in the other theme.
15. **Prices without a currency symbol or with inconsistent decimals** (`£12.5`, `12.50`).
16. **Disabled zoom** or fixed pixel containers causing horizontal scroll on phones.

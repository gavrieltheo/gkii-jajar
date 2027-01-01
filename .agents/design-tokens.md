# GKII Jajar Solo — UI Tokens & Anti-Slop Rules

Visual-only redesign. Preserve all existing routes, API contracts, permissions, validation, and business rules. Do not invent data, routes, or features.

## Exact Colors (Use Tokens Only — Do Not Invent New Colors)
- Primary / Text / Nav: `#111111` (`--gkii-primary`, `--gkii-text`)
- Dark Olive (footer, high emphasis): `#263A2B` (`--gkii-primary-dark`)
- Soft Lime (highlight, positive badge): `#E7F8B8` (`--gkii-primary-soft`)
- Accent / Primary CTA / Active: `#B8E968` (`--gkii-accent`)
- Accent Text / Eyebrow / Safe Focus Ring: `#6C5A1A` (`--gkii-accent-text`)
- Surface (cards, panels, forms): `#FFFFFF` (`--gkii-surface`)
- Canvas / Warm Paper BG / Table Header: `#F4F4EE` (`--gkii-canvas`)
- Muted / Metadata: `#68705F` (`--gkii-muted`)
- Border (1px solid): `#D9DED3` (`--gkii-border`)
- Danger / Expense: `#B94A48` (`--gkii-danger`) | Soft BG: `#FBE9E8`
- Info: `#688052` (`--gkii-info`)

## Typography
- Display / Editorial Serif: `Georgia, serif` (public hero, h1, section headings, quotes only — NEVER for tables, forms, or admin controls).
- UI / Body / Data Sans: `system-ui, sans-serif` (nav, forms, tables, admin headings, body copy).
- Scale: display `clamp(2.5rem, 6vw, 5.8rem)`, h1 `clamp(2rem, 4vw, 3.5rem)`, h2 `clamp(1.6rem, 3vw, 2.5rem)`, h3 `1.5rem`, h4 `1.25rem`, body `1rem`, small `0.875rem`, label `0.72rem`.
- Numbers & Rupiah: `tabular-nums`, preserve up to 2 decimal digits.

## Shape, Spacing & Layout
- Radius: `sm` `0.25rem`, `md` `0.5rem`, `lg` `0.75rem`, `pill` `999px` (badges only).
- Border: `1px solid #D9DED3`. Use flat borders over heavy shadows.
- Shadows: soft `0 0.5rem 1.5rem rgb(18 63 50 / 6%)`, modal `0 1.5rem 4rem rgb(0 0 0 / 28%)`.
- Min touch target / interactive height: `44px`. Focus ring: `3px solid #6C5A1A` (or `#B8E968` on dark surfaces).
- Public max-width: `1440px` (gutter desktop `2rem`, mobile `1rem`).
- Admin sidebar: `17rem` expanded, icon rail collapsed, drawer on mobile (`<992px`). Header min-height `5.5rem`.
- Motion: `120ms` fast, `180ms` normal, `280ms` slow; respect `prefers-reduced-motion`.

## Strict Anti-Slop Rules
- NO purple/blue gradients, NO glowing effects, NO heavy drop shadows.
- NO nested rounded cards inside cards.
- NO decorative icons next to every heading or bullet.
- NEVER communicate status using color alone (always include text label).
- Forms: visible `<label>` always (placeholder is not a label), inline error message.
- Public pages: light compact header, warm paper whitespace, editorial serif headings, hairline dividers, dark olive/ink footer.
- Admin pages: high density, crisp table alignment (horizontal scroll on mobile, actions at end), exact Rupiah format.
- Dashboard (`/admin/dashboard`): ONLY show the 9 existing data groups. No invented charts, metrics, or quick-access cards.
- Finance (`/admin/keuangan`): summary first, transaction table second. No invented analytics/charts.
- Portal Login (`/portal/login`): split-screen editorial visual + Google OAuth only. No email/password or extra providers.

## CSS Variable Blueprint

Define these variables in the global stylesheet and use them instead of raw color, radius, or spacing values:

```css
:root {
  --color-primary: var(--gkii-primary);
  --color-primary-dark: var(--gkii-primary-dark);
  --color-accent: var(--gkii-accent);
  --color-accent-soft: var(--gkii-primary-soft);
  --color-canvas: var(--gkii-canvas);
  --color-surface: var(--gkii-surface);
  --color-text: var(--gkii-text);
  --color-muted: var(--gkii-muted);
  --color-border: var(--gkii-border);
  --color-danger: var(--gkii-danger);
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;
}
```

Do not replace existing semantic variables blindly. Map existing variables to this blueprint first, then verify public, auth, and admin shells separately.

## UI Execution Order

Apply the system in this order to minimize repeated edits:

1. Global variables, body defaults, typography, links, buttons, forms, and borders.
2. Shared public header, admin header, sidebar, collapsed rail, and mobile drawer.
3. Shared card, table, badge, empty state, and loading state primitives.
4. One page section per task, starting with the affected route only.
5. Desktop and mobile browser verification before moving to the next section.

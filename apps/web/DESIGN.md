# Open Newsroom — Frontend Design System

This document defines the shared visual language for the Next.js web application. Use the semantic CSS variables in `src/app/globals.css` as the source of truth; avoid one-off hex values in new components.

## Product direction

A calm, editorial SaaS workspace: structured, trustworthy and content-first. The public newsroom may use expressive serif display typography; operational Studio surfaces use a restrained sans-serif hierarchy and compact data presentation.

## Foundations

- **Color:** warm neutral canvas, white/light card surfaces, deep green-black text, a single restrained terracotta primary action, and semantic success/warning states.
- **Dark theme:** semantic tokens are provided under `.dark`; consumers should use tokens rather than hard-coded light values.
- **Typography:** IBM Plex Sans is the primary Latin UI family; IBM Plex Sans Arabic supplies Arabic glyphs and Arabic-first text rendering. Both are loaded with `next/font` using explicit weights and exposed as `--font-ibm-plex-sans` and `--font-ibm-plex-sans-arabic`. Arabic locale prioritizes IBM Plex Sans Arabic; mixed-script text falls back between both families. Serif is reserved for editorial display moments. Use balanced headings, readable line-height and pretty paragraph wrapping.
- **Spacing:** use the Tailwind spacing scale. Keep dense navigation compact and give primary content consistent page gutters.
- **Shape:** 0.875rem shared radius, with smaller radii for controls and larger radii only for prominent panels.
- **Elevation:** subtle card shadow; use borders and surface contrast before stronger shadows.
- **Motion:** no decorative animation. Keep interaction feedback short and honor reduced-motion preferences.

## Components

- Buttons use the shared Button primitive and semantic variants: default, secondary, outline, ghost and destructive.
- Inputs use the shared Input primitive, visible focus rings, semantic border and background tokens.
- Cards use the shared Card family and semantic card tokens.
- Status labels use Badge variants; do not use color as the only status signal.
- Icon-only controls require an accessible name.

## Layout and responsive behavior

- Studio desktop uses a fixed-width navigation rail and flexible content canvas.
- Tablet and mobile collapse the navigation rail into a horizontally scrollable navigation row.
- Dashboard metric cards use four columns on wide screens and two columns on compact screens.
- Forms stack into one column on mobile; avoid horizontal scrolling except for explicitly scrollable navigation.
- All layouts must support Arabic RTL and English LTR without relying on left/right-only layout assumptions.

## Localization and direction\n\n- The root `LocaleProvider` persists the selected `en` or `ar` locale and synchronizes the document `lang` and `dir` attributes. Arabic maps to RTL; English maps to LTR.\n- Locale changes apply across public pages, authentication and Studio without requiring a route reload. Browser storage failures must not prevent the current-session locale from changing.\n- Use CSS logical properties (`margin-inline-*`, `padding-inline-*`, `border-inline-*`, `inset-inline-*`) instead of physical left/right properties for directional layout.\n- Use `dir="auto"` for user-authored article text and metadata; keep machine identifiers such as email addresses explicitly LTR.\n- The Stories workspace, article editor, revision history, and session/access states provide Arabic and English copy. The overview dashboard, remaining navigation, and placeholder sections still need translation before the entire Studio can be described as fully localized.
- The locale provider waits for the browser preference read to finish before persisting a locale, preventing the default English state from overwriting a saved Arabic preference during hydration.\n\n## Usage rules

1. Prefer existing primitives over introducing another component library.
2. Consume semantic tokens; do not create duplicate palette values.
3. Use `tabular-nums` for quantities and timestamps.
4. Give every empty state one clear next action.
5. Keep focus visible and ensure every interactive control has an accessible name.
6. Never present roadmap items or placeholder data as live product metrics.

## Semantic status tokens

Use `--success`, `--success-bg`, `--warning`, and `--warning-bg` for status badges and indicators. Avoid hard-coded success/warning palettes in new UI. The `.dark` theme overrides these semantic tokens.

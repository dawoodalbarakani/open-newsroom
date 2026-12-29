# Frontend architecture

## Direction

The public newsroom uses a Modern Editorial visual language: a restrained editorial layout, expressive serif display typography, generous whitespace, and a single vermilion action color. The Studio uses the same palette with denser application navigation and workspace surfaces.

Palette (Ant-Design It Modern Editorial):
- Background: `#F9F9F9`
- Foreground: `#121212`
- Action: `#D44A3A`
- Secondary neutral: `#8F8F8F`

## Stack

- Next.js 15 App Router and React 19.
- Tailwind CSS v4 through `@tailwindcss/postcss`.
- shadcn/ui-compatible source components configured in `apps/web/components.json`.
- Radix Slot for polymorphic buttons, class-variance-authority for variants, clsx and tailwind-merge for class composition, Lucide icons.
- Components are owned in `src/components/ui`; application compositions remain in route files.

## Routes

- `/`: public editorial landing page.
- `/studio`: responsive editorial workspace overview.
- `/studio/stories/new`: editor foundation and integration placeholder.
- `/studio/[section]`: explicit preview placeholders for Stories, Media, Team, Settings and Help.

## Data and security boundary

Studio currently runs in preview mode. Metrics, articles, media and member records are not fabricated or loaded from the API. The route does not expose organization data. Before connecting real workspace data, add authenticated server-side session handling, enforce organization membership and role permissions on every request, and scope database queries with the transaction-scoped tenant context. Do not treat hidden navigation or disabled controls as authorization.

## Performance and accessibility

- Route pages are React Server Components; no client component is introduced for static layout.
- Icons are imported by named export rather than a barrel package.
- Navigation uses semantic links, labels and current-page state; icon-only buttons have accessible names.
- Layout adapts from desktop sidebar to compact mobile navigation and fluid content columns.
- Keep interactive editor state and data fetching out of the initial shell until the API contracts are ready.

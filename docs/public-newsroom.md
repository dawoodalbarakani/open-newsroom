# Public newsroom API and web experience

The public newsroom is a read-only surface for published articles. It is addressed by the organization's unique slug and never exposes drafts, review states, author identifiers, or tenant identifiers.

## API

- `GET /api/public/newsrooms/:organizationSlug/articles?locale=en|ar` lists up to 50 published articles, newest first.
- `GET /api/public/newsrooms/:organizationSlug/articles/:articleSlug?locale=en|ar` returns one published article and its body.
- The locale query is optional and accepts only `en` or `ar`.
- Unknown organizations and unpublished or missing articles return 404.

Both endpoints are unauthenticated and read-only. Article reads are executed within the organization's PostgreSQL RLS scope. The response mapper explicitly selects public fields.

## Static web hosting

The `/newsroom/` route is compatible with the static GitHub Pages export. Enter an organization slug to load its public articles from the configured API. The API must be deployed separately and configured with the correct `WEB_ORIGIN`. Set the repository Actions variable `NEXT_PUBLIC_API_BASE_URL` to the public API origin plus `/api` so the Pages build embeds the correct endpoint. If this variable is absent, the production reader shows a configuration error rather than sending requests to localhost.

This first slice provides article listing and reading with English/Arabic direction and language filtering. Per-organization custom domains, category navigation, metadata generated from live content, sitemap/robots, search and rich block rendering remain subsequent work.

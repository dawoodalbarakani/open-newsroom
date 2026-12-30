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

The public reader supports article listing, category navigation, search, and English/Arabic direction. Search and list filtering are client-driven; individual stories use crawlable static routes generated at build time.

## Taxonomy and search

- `GET /api/public/newsrooms/:organizationSlug/categories` returns categories that have at least one published article in the newsroom.
- `GET /api/public/newsrooms/:organizationSlug/articles?q=climate&category=local-news&locale=en` filters published articles by case-insensitive title, summary and body search, category slug and locale.
- Search terms are trimmed and limited to 120 characters. Category slugs use lowercase alphanumeric segments separated by single hyphens. Locale remains restricted to `en` and `ar`.
- Categories and article-category links are organization-scoped, protected by PostgreSQL row-level security, and created by migration `0004_public_taxonomy`.
- The public reader now exposes responsive search and category navigation in both supported languages.

The authenticated Studio API supports organization-scoped category listing, creation, editing and deletion. Article category assignments can be read and atomically replaced through `GET/PUT /api/organizations/:organizationId/articles/:articleId/categories`; assignment validates that the article and every category belong to the active newsroom. Category management and assignment endpoints require the `taxonomy.manage` permission (owner, admin and editor roles), while reading assignments requires `articles.read`. The Studio includes a bilingual category-management workspace and article-editor category selection for owner, admin and editor roles. The public API also exposes `GET /api/public/sitemap`, which returns only published article route identifiers and modification timestamps across newsrooms, with each newsroom read performed inside its PostgreSQL RLS scope. The static web build uses this index to pre-render `/newsroom/:organizationSlug/:articleSlug/:locale/` pages. Each generated page includes article-specific title, description, canonical URL, Open Graph article metadata, and Twitter summary metadata. Next.js generates `sitemap.xml` with the platform home, newsroom index, and published article routes, plus `robots.txt` with the public crawl policy. On the current GitHub Pages project URL, `robots.txt` is served below the repository base path rather than the host root; submit the sitemap URL directly to search consoles or use a custom domain/root-site deployment when host-level robots policy is required. Set the GitHub Actions variable `NEXT_PUBLIC_API_BASE_URL` to the deployed API origin plus `/api` and ensure it is reachable during the Pages build; set `NEXT_PUBLIC_SITE_URL` to the public site origin for canonical URLs. Because GitHub Pages is static, newly published articles enter the HTML pages and sitemap on the next successful Pages build; this is not runtime ISR. If the API URL is unavailable during build or there are no published articles, the export uses one non-indexable not-found fallback to satisfy Next.js static-export requirements and emits an empty sitemap; SEO completeness requires a successful build against the live public API.

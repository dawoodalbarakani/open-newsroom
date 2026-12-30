# Roadmap

The project is delivered sequentially. A phase is complete only when implementation, automated checks, documentation, and review evidence exist.

- [x] Phase 0 — Public repository, AGPL-3.0 license, workspace foundation, initial public landing page, API health endpoint, PostgreSQL/Drizzle schema seed, CI typecheck/tests, and GitHub Pages static build/deployment workflow.
- [x] Phase 1 — Shared content contracts, Arabic/English slug validation, initial PostgreSQL migration, and PostgreSQL integration-test harness.
- [ ] Phase 2 — Identity, organizations, multi-organization membership, role policy, tenant isolation, authentication, and organization lifecycle APIs. (HttpOnly browser sessions, Origin validation, session introspection, active organization listing, membership roster, role/status management and invitation creation are implemented; invitation acceptance is available in Studio; email delivery, invitation expiry/revocation, refresh rotation, revocation, account recovery, rate limiting and complete audit coverage remain.)
- [ ] Phase 3 — Article model, revisions, block editor, media library, and taxonomy. (Article CRUD, revision snapshots, status transitions, tenant RLS foundations, and the live Studio article list/draft creation flow, draft editor, and revision history panel are implemented; Studio overview and Media/Settings/Help sections support Arabic/English; Team now has a live organization membership workspace with roster search, invitation creation, role updates and suspension/reactivation controls. Media now has a live image library with upload, preview, article association and detach controls. Shared localized navigation and topbars are in place; a dedicated new-story route opens the draft form; rich block editor remains; organization-scoped taxonomy CRUD and article assignments are implemented and tracked with the public newsroom work in Phase 5; the media library supports verified image uploads, tenant-scoped metadata, authenticated content retrieval and article attachment, with durable-volume deployment documented.)
- [ ] Phase 4 — Editorial workflow, approvals, scheduling, publishing, and archive. (Review, approval, publish and archive endpoints are integrated into the Studio editor with role-aware action visibility and revision refresh; scheduling and publication automation remain.)
- [ ] Phase 5 — Public newsroom pages, search, localization, SEO, and responsive accessibility. (Initial public, unauthenticated published-article list/detail API scoped to organization slug and PostgreSQL RLS; static-export-compatible Arabic/English public reader route at `/newsroom/`; organization-scoped category and article-category tables with RLS, public category listing, case-insensitive published-story search, category/locale filters, responsive bilingual category navigation, and newsroom route metadata are implemented; Studio category CRUD and transactional article-category assignment APIs, organization role authorization, and a bilingual category-management workspace and article-editor category selection for owner/admin/editor roles are implemented; published-only static article routes with per-article metadata, Open Graph/Twitter cards, canonical URLs, sitemap.xml and robots.txt are implemented; build-time refresh for newly published articles and rich block rendering remain.)
- [ ] Phase 6 — RSS 2.0, Atom, JSON Feed, REST/OpenAPI, and webhooks.
- [ ] Phase 7 — SaaS provisioning, custom domains, organization branding, and operational controls.
- [ ] Phase 8 — Security review, performance, backup/restore, deployment guides, release automation, and v1.0.

## Release gates

- Typecheck and tests pass in CI.
- Workspace builds pass in CI.
- Database migrations are reproducible from an empty PostgreSQL database.
- Tenant isolation and authorization tests pass.
- Public pages meet responsive and accessibility acceptance checks.
- Security policy and self-hosting documentation are current.

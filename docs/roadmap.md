# Roadmap

The project is delivered sequentially. A phase is complete only when implementation, automated checks, documentation, and review evidence exist.

- [x] Phase 0 — Public repository, AGPL-3.0 license, workspace foundation, initial public landing page, API health endpoint, PostgreSQL/Drizzle schema seed, CI typecheck/tests, and GitHub Pages static build/deployment workflow. The first verified typecheck and test run passed; the initial Pages build artifact was generated successfully.
- [ ] Phase 1 — Development ergonomics, shared content contracts, database migrations, and integration-test harness.
- [ ] Phase 2 — Organizations, authentication, membership, and tenant isolation.
- [ ] Phase 3 — Article model, revisions, block editor, media library, and taxonomy.
- [ ] Phase 4 — Editorial workflow, approvals, scheduling, publishing, and archive.
- [ ] Phase 5 — Public newsroom pages, search, localization, SEO, and responsive accessibility.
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

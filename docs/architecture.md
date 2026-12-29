# Architecture

## Principles

1. Start with a modular monolith; split services only when operational evidence requires it.
2. PostgreSQL is the system of record.
3. Organizations own content; organization-scoped access is enforced at the API boundary and database query layer.
4. Keep content portable through open formats and documented APIs.
5. Treat localization and RTL/LTR as first-class product requirements.
6. Keep public rendering independent from the editorial administration UI.

## Current foundation

- `apps/web`: Next.js public newsroom.
- `apps/api`: NestJS API, Drizzle schema, and PostgreSQL migrations.
- `packages/content`: shared article contracts, locale/status types, slug normalization, and input validation.
- `docs/*`: product and engineering documentation.

## Planned domain modules

- Identity and organizations
- Editorial content and revisions
- Media assets
- Workflow and scheduling
- Taxonomy and navigation
- Distribution (RSS, Atom, JSON Feed, webhooks)
- Search and analytics

## Data isolation

Every organization-owned record must carry an organization identifier. API operations must derive organization access from the authenticated principal, never trust a client-supplied organization ID alone. Cross-tenant access tests are required before multi-tenant functionality is considered production-ready.

## Database migrations

Drizzle schema is in `apps/api/src/db/schema.ts`; committed SQL migrations live in `apps/api/drizzle`. Run `pnpm --filter @open-newsroom/api db:migrate` after setting `DATABASE_URL`. Schema changes must include a migration and be reproducible against an empty PostgreSQL database.

## Deployment modes

Self-hosted and SaaS share the same application. SaaS adds tenant provisioning, operational isolation, billing, and managed backups; these concerns must not leak into the core content model.

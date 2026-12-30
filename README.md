# Open Newsroom

An open-source, self-hostable newsroom CMS and editorial publishing platform.

**Status:** Active development — the foundation and first multi-tenant API slice are implemented; the full editorial CMS is still in progress.

## Product goals

- Public newsroom websites with editorial-first layouts.
- Multi-organization publishing with isolated workspaces.
- Articles, press releases, announcements, and product updates.
- Block-based content editing and media management.
- Draft, review, approval, scheduling, publishing, and archival workflows.
- Arabic (RTL) and English (LTR).
- RSS 2.0, Atom, JSON Feed, REST API, and OpenAPI.
- Self-hosted deployments and a future managed SaaS offering.

## Stack

- pnpm workspaces
- Next.js + React + TypeScript (public newsroom)
- NestJS + TypeScript (API)
- PostgreSQL + Drizzle ORM
- shadcn/ui-compatible design system
- Vitest and GitHub Actions

The initial release is a modular monolith. Redis, Elasticsearch, and microservices are intentionally deferred until measured requirements justify them.

## Repository layout

```text
apps/
  web/       Public newsroom
  api/       NestJS API, auth, organization access, and database migrations
packages/
  content/   Shared content contracts
docs/        Architecture and development documentation
```

## Requirements

- Node.js 22+
- pnpm 10+
- PostgreSQL 16+

## Getting started

```bash
corepack enable
pnpm install
cp .env.example .env
# Set a unique JWT_SECRET (at least 32 bytes) in .env
# Start PostgreSQL, then run migrations:
docker compose up -d postgres
pnpm --filter @open-newsroom/api db:migrate
pnpm dev
```

The web app runs on http://localhost:3000 and the API on http://localhost:4000.

## Public newsroom\n\nThe static-export-compatible public reader is available at `/newsroom/`. Enter an organization slug to browse published articles in English or Arabic. The public API is documented in [Public newsroom](docs/public-newsroom.md). The web export is static; the API must be deployed separately for live article data.\n\n## Multi-tenant API (initial)

- `POST /api/auth/register` — create a user and first organization; creator becomes its owner.
- `POST /api/auth/login` — exchange credentials for a short-lived bearer token.
- `GET /api/organizations` — list the authenticated user's active organizations.
- `GET /api/organizations/:organizationId` — retrieve an organization after membership authorization.

See [Multi-tenancy](docs/multi-tenancy.md) for role semantics, tenant isolation, PostgreSQL RLS, and current hardening gaps.

## Quality checks

```bash
pnpm typecheck
pnpm test
pnpm build
```

## Documentation

- [Architecture](docs/architecture.md)
- [Multi-tenancy](docs/multi-tenancy.md)
- [Roadmap](docs/roadmap.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)

## License

GNU Affero General Public License v3.0. See [LICENSE](LICENSE).

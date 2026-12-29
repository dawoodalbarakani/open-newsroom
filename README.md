# Open Newsroom

An open-source, self-hostable newsroom CMS and editorial publishing platform.

**Status:** Foundation phase — the repository is being built sequentially. Features are marked as implemented only after code and checks exist.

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
  api/       NestJS API
packages/
  content/   Shared content contracts
docs/        Architecture and development documentation
```

## Requirements

- Node.js 22+
- pnpm 10+
- PostgreSQL 16+ (needed when database-backed modules are enabled)

## Getting started

```bash
corepack enable
pnpm install
cp .env.example .env
pnpm dev
```

The web app runs on http://localhost:3000 and the API on http://localhost:4000.

## Quality checks

```bash
pnpm typecheck
pnpm test
```

## Configuration

See [.env.example](.env.example). Never commit secrets.

## Documentation

- [Architecture](docs/architecture.md)
- [Roadmap](docs/roadmap.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)

## License

GNU Affero General Public License v3.0. See [LICENSE](LICENSE).

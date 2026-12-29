# Multi-tenancy and organization isolation

## Tenant model

Open Newsroom uses a shared-schema, shared-database model. Each newsroom is an organization with its own slug, editorial content, members, and configuration. A user identity is global and may hold memberships in multiple organizations.

## Roles

| Role | Intended access |
| --- | --- |
| Owner | Full organization and editorial control |
| Admin | Organization settings, membership administration, and editorial control |
| Editor | Review, edit, and publish newsroom content |
| Author | Create content and edit own drafts |
| Viewer | Read-only access |

Membership state is invited, active, or suspended. Only active memberships authorize actions. Role grants are evaluated within the selected organization; a user's role in one newsroom never carries over to another.

## Security invariants

1. Resolve the acting user from a verified authentication principal, never from a request body or query parameter.
2. Resolve membership by both authenticated user ID and requested organization ID.
3. Reject missing, invited, and suspended memberships before executing organization-scoped operations.
4. Check the required action against the role for that membership.
5. Do not accept a client-supplied organization ID as proof of authorization.
6. Every organization-owned row must carry an organization ID and use tenant-scoped queries.
7. Article rows are protected by PostgreSQL Row-Level Security (RLS). The request transaction must set app.current_organization_id transaction-locally only after membership authorization. Never use a session-level setting on a pooled connection.

## PostgreSQL RLS

Migration 0001_multi_tenant.sql enables and forces RLS on articles. The policy uses the transaction-local app.current_organization_id value for reads, updates, deletes, and inserts. Missing context returns no rows and rejects writes. Production must connect as a non-superuser application role that does not own protected tables; PostgreSQL superusers and roles with BYPASSRLS bypass row policies.

All new tenant-owned tables must receive equivalent RLS policies in their migration. Membership and identity tables require carefully scoped policies and must not be exposed through generic organization CRUD endpoints.

## Migration and rollout

Run pnpm --filter @open-newsroom/api db:migrate with DATABASE_URL configured. Existing organizations remain intact. Existing articles retain their organization foreign key. New user and membership tables start empty; there is no implicit owner assignment or unsafe backfill.

## Tests

Unit tests cover role grants, active membership resolution, suspension, and cross-organization denial. PostgreSQL integration tests validate migration behavior and organization-scoped uniqueness. RLS behavior must additionally be exercised using a non-superuser, non-table-owner application role in CI and staging.

## Current implementation boundary

This phase establishes the data model, authorization policy primitives, and article RLS boundary. Authentication token issuance/verification, organization lifecycle endpoints, invitations, and a transaction-scoped database context are subsequent implementation steps and must be completed before exposing tenant APIs publicly.

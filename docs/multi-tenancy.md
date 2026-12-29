# Multi-tenancy and organization isolation

## Tenant model

Open Newsroom uses a shared-schema, shared-database model. Each newsroom is an organization. User identities are global and may belong to multiple organizations through separate memberships.

## Roles

| Role | Access |
| --- | --- |
| Owner | Full organization and editorial control |
| Admin | Organization and membership administration |
| Editor | Review, edit, and publish newsroom content |
| Author | Create content and edit own drafts |
| Viewer | Read-only access |

Only active memberships authorize access. A user's role in one organization never carries into another.

## Implemented API

- POST /api/auth/register — creates a user, an organization, and an active owner membership in one database transaction.
- POST /api/auth/login — verifies credentials and returns a one-hour HS256 bearer access token.
- GET /api/organizations — lists the authenticated user's active organization memberships.
- GET /api/organizations/:organizationId — requires an active membership in that exact organization.
- GET /api/organizations/:organizationId/audit-logs — returns the latest 100 audit events for owners and admins.
- POST /api/organizations/:organizationId/transfer-ownership — owner-only transfer to another active member; previous owner becomes admin.

Registration requires a password of at least 12 characters and a globally unique email. Configure JWT_SECRET with at least 32 bytes and DATABASE_URL before running the API. Passwords are stored as bcrypt hashes, never as plaintext.

## Security invariants

1. Resolve the actor from a verified bearer token, never from a request body or query parameter.
2. Resolve membership by both authenticated user ID and requested organization ID.
3. Reject missing, invited, and suspended memberships before organization-scoped operations.
4. Check the required action against the role for that membership.
5. Do not accept a client-supplied organization ID as proof of authorization.
6. Every organization-owned row must carry an organization ID and use tenant-scoped queries.
7. Article rows are protected by PostgreSQL Row-Level Security (RLS). A request transaction must set app.current_organization_id transaction-locally only after membership authorization. Never use a session-level setting on a pooled connection.

## PostgreSQL RLS

Migration 0001_multi_tenant.sql enables and forces RLS on articles. The policy uses transaction-local app.current_organization_id for reads and writes. Missing context returns no rows and rejects writes. Production must connect as a non-superuser application role that does not own protected tables; superusers and roles with BYPASSRLS bypass row policies.

All new tenant-owned tables must receive equivalent RLS policies in their migration. Membership and identity tables require carefully scoped policies.

## Remaining production hardening

The current API now supports additional organizations, account-to-account invitations, invitation acceptance, and membership role/status management. Invitations currently require the invitee to have an account and do not send email. Before production exposure, add email delivery and expiring invitation tokens, email verification, refresh-token rotation and revocation, rate limiting, class-based DTO validation, password reset, audit events for all membership changes, owner recovery, and transaction-scoped RLS context around every tenant data operation. The audit log is tenant-isolated by PostgreSQL RLS; use a non-superuser application role and set app.current_organization_id transaction-locally after membership authorization. The current organization read endpoint is membership-gated; article endpoints must not be exposed until their transaction context sets the RLS variable.

# Article API and editorial workflow

All endpoints require a bearer access token and an active organization membership. Routes are rooted at `/api/organizations/:organizationId/articles`. Every article read/write runs inside a transaction that sets `app.current_organization_id`; PostgreSQL row-level security remains the tenant boundary.

## Endpoints

| Method | Path | Permission | Behavior |
|---|---|---|---|
| GET | `/` | `articles.read` | List articles; optional `status`, `locale`, `limit` filters |
| POST | `/` | `articles.create` | Create a draft and revision 1 |
| GET | `/:articleId` | `articles.read` | Read one tenant-scoped article |
| GET | `/:articleId/revisions` | `articles.read` | List immutable revision snapshots |
| PATCH | `/:articleId` | `articles.update_own` | Update draft; authors can update only their own articles |
| POST | `/:articleId/submit-review` | `articles.update_own` | Submit a draft for editorial review |
| POST | `/:articleId/review` | `articles.review` | Approve or request changes |
| POST | `/:articleId/publish` | `articles.publish` | Publish an approved article |
| POST | `/:articleId/archive` | `articles.delete` | Archive a published article |

## Editorial state machine

```text
draft --submit_for_review--> in_review
in_review --approve--> approved
in_review --request_changes--> draft
approved --publish--> published
published --archive--> archived
```

Invalid transitions are rejected. Every successful create, edit, and workflow transition appends an immutable revision snapshot in the same database transaction. Revision records have their own forced PostgreSQL RLS policy.

## Article fields

- `title`: required, up to 180 characters.
- `slug`: lowercase Latin/Arabic letters, numbers and hyphens; unique per organization and locale.
- `locale`: `en` or `ar`.
- `summary`: up to 300 characters.
- `body`: text up to 200,000 characters. A structured block editor and media references are later work.

## Frontend integration boundary

The Studio editor is still a preview and does not claim to save content until the frontend authentication/session flow is connected. Do not store bearer tokens in localStorage. The next integration step must choose a secure session strategy compatible with the selected hosting mode, then bind list/create/edit/review actions to these endpoints.

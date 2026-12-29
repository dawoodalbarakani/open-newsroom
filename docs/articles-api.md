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

The Studio uses a shared Arabic/English navigation shell and localized page breadcrumbs. The Stories screen loads, filters, searches, and creates articles for the active organization; the dedicated `/studio/stories/new` route opens the draft form directly. The static-export-compatible editor reads article details and immutable revision history, updates draft fields through PATCH, and refreshes the revision list after a successful save. It supports headline, slug, summary, body and locale editing. Role-aware workflow controls expose only the actions allowed by the active membership: authors may submit their own drafts, editors/admins/owners may review and publish, and only owners/admins may archive. Workflow requests use the submit-review, review, publish and archive endpoints; successful transitions update the visible article and revision history. The API remains the authorization boundary and rejects unauthorized or invalid transitions. Unsaved edits disable workflow actions until the draft is saved. Do not store bearer tokens in localStorage.

# Media library API

All routes require an authenticated session and an active membership in the organization named in the route. Media metadata and article associations are tenant-scoped and protected by PostgreSQL row-level security.

## Endpoints

| Method | Path | Permission | Behavior |
|---|---|---|---|
| GET | `/api/organizations/:organizationId/media` | `media.read` | List up to 100 assets and their article links |
| POST | `/api/organizations/:organizationId/media` | `media.upload` | Upload one verified image as base64 JSON |
| GET | `/api/organizations/:organizationId/media/:mediaId/content` | `media.read` | Return the image content as base64 |
| POST | `/api/organizations/:organizationId/media/:mediaId/attach` | `media.attach` | Attach an asset to an article in the same organization |
| DELETE | `/api/organizations/:organizationId/media/:mediaId/attach/:articleId` | `media.attach` | Remove an article association without deleting the asset |

## Upload contract

Send JSON with `filename`, `mimeType`, `data` (base64 only, without a data-URL prefix), and optional `altText`. The API enforces an 8 MiB file limit, verifies the file signature against JPEG, PNG, GIF or WebP, normalizes the display filename, and generates a random storage key. SVG and arbitrary documents are intentionally rejected in this first version.

## Storage and deployment

The current storage adapter writes files to `MEDIA_STORAGE_DIR` (default `uploads/media`) using exclusive file creation and restrictive file permissions. Configure this path as a persistent volume outside the web root and include it in backup/restore procedures. Do not deploy this local adapter on ephemeral serverless storage. A durable S3-compatible object-storage adapter, malware scanning, image transformation/thumbnail generation, quotas, deletion/retention workflows and upload rate limiting remain production-hardening work.

Content is delivered through an authenticated API endpoint; asset bytes are not exposed from a public static directory. Organization access is checked before metadata or file content is returned.

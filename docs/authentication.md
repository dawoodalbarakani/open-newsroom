# Authentication and browser sessions

The API issues one-hour JWT access sessions in an `on_access` cookie. The cookie is `HttpOnly`, scoped to `/api`, and never returned in the login/register JSON response. The browser API client uses `credentials: "include"`; do not copy session tokens into localStorage or sessionStorage.

## Endpoints

- `POST /api/auth/register` — creates the first user and owner organization, then sets the session cookie.
- `POST /api/auth/login` — validates credentials and sets the session cookie.
- `GET /api/auth/session` — returns the current user and active organization memberships.
- `POST /api/auth/logout` — clears the browser cookie.

The Studio client checks the session before rendering its workspace, redirects expired or missing sessions to `/studio/login`, and provides an in-memory organization selector. API authorization remains authoritative; the client gate is not a security boundary.

Login, registration and logout require an `Origin` header exactly matching `WEB_ORIGIN`. Cookie-authenticated unsafe methods also enforce this origin check, including requests carrying an unrelated Authorization header. CORS allows credentials only from the configured web origin.

## Deployment requirements

Set `WEB_ORIGIN` to the exact public frontend origin (scheme + host + optional port; no path), and set `NEXT_PUBLIC_API_BASE_URL` to the API base URL ending in `/api`. Production cookies use `Secure; HttpOnly; SameSite=None` so cross-origin fetches can include them.

For reliable browser support, deploy the frontend and API on the same registrable site (for example, `newsroom.example.com` and `api.newsroom.example.com`). Browsers increasingly block third-party cookies; a GitHub Pages `github.io` frontend calling an unrelated API domain may not retain or send the session cookie. Use a custom frontend domain or a same-origin reverse proxy before enabling production sign-in.

The access token currently expires after one hour. Refresh-token rotation, server-side revocation, password reset, email verification, rate limiting and MFA are not implemented; this is not yet a complete production identity system.

# CampusFlow Project Audit

## Technology audit

- Framework: React 19 with Vite 8
- Language: JavaScript ES modules and JSX
- Styling: plain CSS
- Icons: lucide-react
- Package manager: npm
- Lockfile: package-lock.json
- Routing: browser History API with a custom route resolver
- State: React component state and browser LocalStorage in seed mode
- Backend: optional Node.js/Express API in `server/`, configured through private `server/.env`
- Database: MySQL using the table definitions in `database/schema.sql`
- Authentication: one environment-configured administrator with password + TOTP verification and short-lived JWT bearer tokens; no users table

## Detected dependency versions

- react 19.3.1
- react-dom 19.3.1
- vite 8.4.1
- @vitejs/plugin-react 6.3.1
- lucide-react 0.468.0

Vite 8 requires Node.js 20.19+ or 22.12+.

## Issues found

1. The original project had no URL route implementation.
2. Mock CRUD logic was embedded in application state and not isolated as a centralized backend-independent service.
3. `.env.example` used a legacy mock variable name.
4. API endpoints were only documented and had no reusable HTTP client.
5. The project had no custom 404 or application error boundary.
6. Loading, backend failure, and empty states were incomplete.
7. `.gitignore` did not exclude all local environment variants or Vercel state.
8. Dependency versions used `latest`, making installations less reproducible.
9. Vite and its React plugin were incorrectly placed as runtime dependencies.
10. SPA direct-route fallback was not configured.

## Issues fixed

- Added centralized seed/API mode configuration.
- Added `src/data/seedData.js`.
- Added a centralized API client with JSON and multipart support, timeout handling, bearer headers, HTTP status handling, and network errors.
- Added centralized seed/API data operations.
- Added direct URL route resolution and browser History navigation.
- Added a custom 404 page and application error boundary.
- Added loading and API failure states.
- Added backend/seed labels and no-backend seed behavior.
- Added seed mode and backend mode environment variables.
- Added an Express/MySQL API with authenticated CRUD endpoints for the frontend modules.
- Added database health checks, server-side credentials, CORS allowlisting, and API route tests.
- Added a refreshed responsive public landing page with authenticated sign-in/sign-out actions.
- Added accessible labels and visible focus styles.
- Added `vercel.json` with an SPA rewrite.
- Updated `.gitignore` and `.env.example`.
- Pinned installed package versions and moved build tools to devDependencies.
- Added `PROJECT_AUDIT.md` and `deployment.md`.

## Security findings

- No private credentials or secret values were found in source files.
- `VITE_*` values are browser-exposed by design.
- The API client does not log response bodies or credentials.
- No unsafe HTML rendering is used.
- Authentication currently supports one administrator configured in the backend environment; it has no user-management or password-reset flow.
- LocalStorage seed mode is demonstration storage only and must not be used for sensitive production data.

## Known limitations

- MySQL host and credentials were not provided, so a live database connection cannot be verified until `server/.env` is configured.
- The backend routes were tested with a mock database pool; the actual MySQL server and schema still need to be supplied by the user.
- Vercel account and GitHub credentials are unavailable in this workspace.

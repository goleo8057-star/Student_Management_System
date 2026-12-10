# CampusFlow Project Audit

## Current architecture

- React 19 and Vite 8 frontend with JavaScript/JSX and CSS.
- Browser History API routing.
- Sample records and user changes stored in browser LocalStorage.
- No server, API client, authentication service, or database connection.
- Vercel rewrite supports direct navigation to application routes.

## Local preview behavior

The login form is a local preview gate and accepts any valid email/password pair. It does not verify an account. The workspace is available only in the current browser, and its records do not sync to another device. Use the workspace footer to restore sample records.

## Deployment

Run `npm run build` and publish `dist/` to a static host such as Vercel. No backend URL or environment variables are required. See [deployment.md](deployment.md).

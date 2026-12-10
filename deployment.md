# CampusFlow Deployment Guide

## 1. Project overview

CampusFlow is a React/Vite student-management frontend with a Node.js/Express API for MySQL. Local browser storage is intended for development only; production deployments should use a separately hosted API and database.

## 2. Technology stack and detected versions

- React 19.3.1
- React DOM 19.3.1
- Vite 8.4.1
- @vitejs/plugin-react 6.3.1
- lucide-react 0.468.0
- JavaScript ES modules
- Plain CSS
- npm
- Package lock: `package-lock.json`

Vite 8 requires Node.js 20.19+ or 22.12+. Node.js 22 LTS or a newer compatible LTS release is recommended.

## 3. System requirements

- Node.js 20.19 or later
- npm 10 or later
- Git
- A modern browser
- A Vercel account for hosted deployment
- A GitHub account for automatic GitHub-to-Vercel deployments

## 4. Project folder structure

```text
.
├── src/
│   ├── api/
│   │   ├── apiClient.js
│   │   ├── config.js
│   │   └── mockStore.js
│   ├── components/
│   │   ├── ErrorBoundary.jsx
│   │   ├── Modal.jsx
│   │   └── Sidebar.jsx
│   ├── data/
│   │   ├── modules.js
│   │   └── seedData.js
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── ModulePage.jsx
│   │   └── NotFoundPage.jsx
│   ├── services/
│   │   └── dataService.js
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── server/
│   ├── api.js
│   ├── config.js
│   ├── db.js
│   └── setup-totp.js
├── docs/
│   └── API_ENDPOINTS.md
├── database/
│   └── schema.sql
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
└── vite.config.js
```

## 5. Installation instructions

```bash
cd "student management system project"
npm install
```

Use `npm ci` for a clean, lockfile-based installation.

## 6. Local development setup

Configure the backend first by copying `server/.env.example` to `server/.env`. Fill in the MySQL connection details and set a unique administrator email/password plus a random `JWT_SECRET` of at least 32 characters. Then run `npm run setup:totp` and scan its QR code using an authenticator app. The backend reads this private file; never place these values in Vite's `VITE_*` variables or commit the file.

Ensure the MySQL database is running and contains the tables from `database/schema.sql`, then apply `database/access_schema.sql` to create the college profile, users, and invitation tables. Then set `VITE_ENABLE_SEED_DATA=false` in `.env.local` and keep `VITE_API_BASE_URL=http://localhost:5000/api`.

Start the API and frontend in separate terminals:

```bash
npm run server
```

```bash
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`, and sign in with the administrator email/password plus the current six-digit authenticator code. Verify the backend/database connection at `http://localhost:5000/api/health`.

## 7. Environment variables

Copy `.env.example` to `.env.local` for local configuration:

```bash
copy .env.example .env.local
```

| Variable | Required | Purpose |
|---|---:|---|
| `VITE_ENABLE_SEED_DATA` | Production | `false` uses the real API; `true` enables local browser storage for development |
| `VITE_API_BASE_URL` | Backend mode | Public API base URL, for example `https://api.example.com/api` |
| `VITE_API_TIMEOUT_MS` | No | Request timeout in milliseconds; default is 15000 |

Backend-only settings are in `server/.env` (see `server/.env.example`): `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_TOTP_SECRET`, `JWT_SECRET`, `CORS_ORIGINS`, and `APP_BASE_URL`. Set `APP_BASE_URL` to the exact frontend origin so new invitation links resolve correctly. Generate `ADMIN_TOTP_SECRET` with `npm run setup:totp`. Never put database passwords, private API keys, or server credentials in `VITE_*` variables. Vite exposes these variables to browser code.

## 8. Local storage and backend modes

Local storage mode (development only):

```dotenv
VITE_ENABLE_SEED_DATA=true
VITE_API_BASE_URL=http://localhost:5000/api
VITE_API_TIMEOUT_MS=15000
```

Backend mode:

```dotenv
VITE_ENABLE_SEED_DATA=false
VITE_API_BASE_URL=http://localhost:5000/api
VITE_API_TIMEOUT_MS=15000
```

Restart Vite after changing environment variables. Local-mode changes are stored only in browser LocalStorage, not MySQL. Production builds default to API mode; explicitly set `VITE_ENABLE_SEED_DATA=false`, deploy the API separately, set its `CORS_ORIGINS` to the frontend origin, and use an HTTPS API URL.

Local-mode sign-in does not verify a real account. Never enable local storage mode on a public production deployment.

## 9. API backend configuration

The centralized API contract is in:

- `src/api/config.js`
- `src/api/apiClient.js`
- `src/services/dataService.js`
- `docs/API_ENDPOINTS.md`

Update endpoint paths in `src/api/config.js` or `src/data/modules.js`. Do not copy fetch URLs into individual pages. The API authenticates its configured administrator with a password and TOTP authenticator code, then issues an eight-hour JWT. The frontend stores that access token in `sessionStorage`.

The backend must allow CORS for the Vercel origin and return JSON. The administrator completes college profile setup and manages role-specific invitations from **People & access**. Invitation links are one-time and expire after 72 hours. Supported payload formats include JSON and multipart `FormData`.

## 10. Production build instructions

```bash
npm ci
npm run build
npm run preview
```

The production output is written to `dist/`.

## 11. Vercel account setup

1. Create an account at https://vercel.com.
2. Sign in with GitHub for the simplest setup.
3. Confirm that the account can access the intended GitHub repository.

## 12. GitHub repository setup

Create a new repository on GitHub. Do not commit `.env`, `.env.local`, `node_modules`, or `dist`.

## 13. Pushing the project to GitHub

```bash
git init
git add .
git commit -m "Prepare CampusFlow for Vercel"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

If the repository already exists, configure the existing remote:

```bash
git remote set-url origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push origin main
```

## 14. Connecting GitHub with Vercel

1. Open the Vercel dashboard.
2. Select **Add New** then **Project**.
3. Import the GitHub repository.
4. Confirm Vercel detects Vite.
5. Use the detected settings unless a custom setup is required.

## 15. Configuring Vercel project settings

Recommended settings:

- Framework Preset: **Vite**
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm ci`
- Development Command: `npm run dev`

The included `vercel.json` sends unmatched routes to `index.html`, allowing direct SPA route access and browser refresh. Vercel hosts the frontend only; deploy `server/` on a Node.js host that can access MySQL.

## 16. Configuring production environment variables

In Vercel:

1. Deploy the Express API and configure its private `server/.env` values on the API host.
2. Set `CORS_ORIGINS` on the API to the frontend's exact HTTPS origin.
3. Open **Project Settings** then **Environment Variables** in Vercel.
4. Set `VITE_ENABLE_SEED_DATA=false`.
5. Set `VITE_API_BASE_URL` to the API's HTTPS URL and optionally set `VITE_API_TIMEOUT_MS`.
6. Apply these variables to Production and redeploy.

Environment variables beginning with `VITE_` are included in browser bundles. Never place MySQL credentials, JWT secrets, admin passwords, or TOTP secrets in `VITE_*` variables.

## 17. Deploying the project

After configuration, select **Deploy**. Vercel will run installation and `npm run build`, publish `dist/`, and provide a deployment URL.

## 18. Testing the deployed application

Test these routes directly:

- `/`
- `/students`
- `/departments`
- `/faculty`
- `/courses`
- `/subjects`
- `/classrooms`
- `/enrollments`
- `/fees`
- `/examinations`
- `/results`
- `/library`
- `/attendance`
- `/assignments`
- `/hostel`
- `/does-not-exist`

Verify browser refresh, back/forward navigation, search, pagination, add/edit/delete, mobile navigation, 404 controls, console output, and that data comes from the connected API.

## 19. Custom domain configuration

1. Open **Project Settings** then **Domains**.
2. Add your domain.
3. Follow Vercel's DNS instructions.
4. Add the recommended `A`, `ALIAS`, or `CNAME` records in the domain provider.
5. Wait for DNS propagation and TLS provisioning.
6. Verify direct route access and HTTPS.

## 20. Troubleshooting common deployment errors

- `vite` command not found: run `npm install` and verify `vite` is in devDependencies.
- Build succeeds locally but fails on Vercel: confirm Node.js compatibility and use `npm ci`.
- 404 after refresh: verify `vercel.json` exists and has the SPA rewrite.
- Blank page: open browser console and verify asset paths and environment variables.
- Backend requests fail: verify the API URL, HTTPS, CORS policy, timeout, and response shape.
- Local data appears unexpectedly: set `VITE_ENABLE_SEED_DATA=false` and remove any legacy `VITE_USE_MOCK_API=true` variable.
- Sign-in fails: verify the administrator password, current authenticator code, TOTP secret, and API URL.
- Authorization failure: verify backend token issuance and CORS authorization headers.

## 21. How to update the project after deployment

```bash
git add .
git commit -m "Update CampusFlow"
git push origin main
```

## 22. Redeployment workflow

Pushing to `main` automatically creates a production deployment when the repository is connected to Vercel. Pushing feature branches creates preview deployments.

## 23. Connecting the API and database

1. Create/import the tables from `database/schema.sql` in MySQL, then apply `database/access_schema.sql`.
2. Configure `server/.env` on the API host with MySQL credentials, unique admin credentials, and the frontend URL in `APP_BASE_URL`.
3. Run `npm run setup:totp` locally before deployment and configure the generated secret privately on the API host.
4. Start the API with `npm run server` and verify `/api/health`.
5. Set `VITE_ENABLE_SEED_DATA=false` and the public API URL in Vercel.
6. Redeploy and confirm the frontend can sign in and read records.

## 24. Rollback instructions

1. Open the Vercel project.
2. Open **Deployments**.
3. Find the last known-good deployment.
4. Open its menu and select **Promote to Production** or **Rollback**.

For source rollback:

```bash
git revert <bad-commit>
git push origin main
```

## 25. Production maintenance checklist

- Run `npm ci`.
- Run `npm run build`.
- Review `npm audit` findings.
- Test direct routes and refresh behavior.
- Test desktop, tablet, and mobile layouts.
- Verify environment variables without exposing private credentials.
- Review browser console output.
- Verify production uses the connected API rather than local browser storage.
- Back up backend data if backend mode is enabled.
- Review Vercel logs and usage.
- Keep Node.js and dependencies updated with compatibility testing.

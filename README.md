# CampusFlow — Student Management System (React Frontend)

A responsive React + Vite frontend for the supplied Student Management System MySQL schema. This project follows the frontend structure and workflow style of the referenced Velora repository.

## Current assignment scope

- React + Vite frontend with an optional Node.js/Express API.
- MySQL access is server-side; database credentials are never sent to the browser.
- Local browser storage is available during development; production builds use the configured API by default.

## Quick start

Requirements: Node.js (LTS) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal (normally `http://localhost:5173`).

## Connect to MySQL

The API uses the tables in `database/schema.sql`. Create the database and tables first, then apply `database/access_schema.sql` to add the college profile, invitation, and account tables. For an existing installation, do not rerun the base schema; apply only the access migration.

1. Copy `server/.env.example` to `server/.env` and set your MySQL host, port, database, username, and password. Set a unique admin email/password and a random `JWT_SECRET` of at least 32 characters. Keep this file private; it is ignored by Git.
2. Run `npm run setup:totp` and scan the displayed QR with an authenticator app. The command saves the secret to the private `server/.env`.
3. Copy `.env.example` to `.env.local` and set `VITE_ENABLE_SEED_DATA=false`. Keep `VITE_API_BASE_URL=http://localhost:5000/api` for local development.
4. In one terminal run `npm run server`. It checks the MySQL connection before serving requests.
5. In another terminal run `npm run dev`, then sign in using the admin email, password, and current six-digit authenticator code.
6. Check `http://localhost:5000/api/health`; a successful response reports `"database":"connected"`.

The API supports role-based access for the college administrator, teachers, staff, and students. The administrator signs in with the configured authenticator code, enters college details, and invites staff and students. Staff sign in and invite teachers. Each invitation is private, one-time, and expires after 72 hours; student invitations must be linked to a student record. Staff can only view and revoke their own pending teacher invitations. For production, set `APP_BASE_URL` to the frontend's HTTPS origin so invitation links point to the deployed site. The frontend calls the API; only the backend connects to MySQL. For a hosted database, use its private connection settings in `server/.env` and deploy the API on a server that can reach it. Use HTTPS for a public deployment.

For a local least-privilege MySQL account, after creating the schema with a database administrator, you can grant the API account only the CRUD permissions it needs:

```sql
CREATE USER 'sms_app'@'localhost' IDENTIFIED BY 'choose-a-strong-password';
GRANT SELECT, INSERT, UPDATE, DELETE ON SMS.* TO 'sms_app'@'localhost';
```

Use the same username/password in `server/.env`; for a remote database, adjust the MySQL account host rule to match the API server.

To create a production frontend build:

```bash
npm run build
npm run preview
```

## Included modules

Dashboard, Students, Departments, Faculty, Courses, Subjects, Classrooms, Enrollments, Fees, Examinations, Results, Library, Attendance, Assignments and Hostel.

## Features

- Responsive role-aware dashboard and sidebar navigation.
- Separate page for each database table.
- Search and pagination.
- Role-scoped add, edit and delete permissions through the MySQL API.
- College profile setup, administrator-to-staff and staff-to-teacher invitations, and administrator account enable/disable management.
- Teacher, staff, and student accounts with server-enforced resource access; student records are scoped to their linked student ID.
- LocalStorage persistence in the browser.
- API endpoint contract in `docs/API_ENDPOINTS.md`.
- Mock data shaped around the submitted database columns.

## Project structure

```text
SMS_React_Vite/
├── database/
│   └── schema.sql
├── server/
│   ├── api.js
│   ├── config.js
│   └── setup-totp.js
├── docs/
│   └── API_ENDPOINTS.md
├── src/
│   ├── api/
│   │   ├── config.js
│   │   └── mockStore.js
│   ├── components/
│   │   ├── Modal.jsx
│   │   └── Sidebar.jsx
│   ├── data/
│   │   └── modules.js
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   └── ModulePage.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## Local storage mode

In local storage mode, the browser saves records under `campusflow_sms_mock_v1` in LocalStorage. You can add, edit, search, paginate and delete local records. Use **Restore local records** to restore the initial values.

Local storage is not a database and does not validate all MySQL constraints. Do not use it as the production data store.

## Schema notes

Review the SQL schema with your teacher before changing it. Some fields and relationships may need normalization, such as `DEPARTMENT.student_name`, marks stored in `subjects`, `CLASSROOM.student_id`, and `LIBRARY.fine` being text.

## Local and production modes

Local storage mode is enabled with `VITE_ENABLE_SEED_DATA=true` in `.env.local`. It stores changes in browser LocalStorage and does not authenticate a real account. Use it only for local development.

For production, set `VITE_ENABLE_SEED_DATA=false` and configure `VITE_API_BASE_URL` to the deployed API. Production builds default to API mode; no local sample data or password-only preview access is enabled by default.

The administrator uses the credentials and TOTP authenticator secret in `server/.env`; invited teachers, staff, and students use their email and password. Access tokens are short-lived. Invitation secrets are stored only as hashes in MySQL and the original link is shown once when created.

See `deployment.md` for complete installation and Vercel deployment instructions.

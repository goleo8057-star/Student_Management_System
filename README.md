# CampusFlow Student Management

CampusFlow is a frontend-only React and Vite application. It does not connect to an API or database. Login is a local preview gate, and all records are stored in the current browser's LocalStorage.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Enter any valid email and password on the login screen to open the workspace.

## Build and deploy

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` directory to Vercel or another static hosting service. No backend URL or environment variables are required. Vercel route rewrites are configured in `vercel.json`.

## Data storage

Records are saved in browser LocalStorage under `campusflow_sms_mock_v1`. Use **Restore sample records** in the workspace footer to restore the initial sample data. Browser storage is local to one browser on one device; it does not sync between users or devices.

## Included areas

Dashboard, Students, Departments, Faculty, Courses, Subjects, Classrooms, Enrollments, Fees, Examinations, Results, Library, Attendance, Assignments, and Hostel.

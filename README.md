# CampusFlow Student Management

CampusFlow is a React and Vite application. Its student management workspace is frontend-only: login is a local preview gate, and records are stored in the current browser's LocalStorage. The root page opens the CampusFlow landing page; FRAME movie discovery is available at `/movies`.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite for the CampusFlow landing page. Enter any valid email and password on the login screen to open the workspace. Visit `/movies` for FRAME movie discovery.

## Movie discovery API

FRAME uses TMDB for trending, popular, top-rated, and upcoming movies; movie search, genres, details, credits, videos, and recommendations. Request a TMDB v3 API key and copy `.env.example` to `.env`, then set `VITE_TMDB_API_KEY`. Restart Vite after changing environment variables.

`VITE_` variables are compiled into the public browser bundle. Use a restricted, revocable TMDB key for this browser-only setup; never put an API Read Access Token or another private credential here. For production deployments, configure the same variable in the host's build settings. TMDB requires attribution; the movie page includes it and is not endorsed or certified by TMDB.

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

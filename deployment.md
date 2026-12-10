# Deploy CampusFlow

CampusFlow is a static frontend. It has no Express server, API, database, or backend environment variables. Login opens a local preview workspace, and changes are stored in the visitor's browser.

## Vercel

1. Import the repository into Vercel.
2. Select the Vite preset, or use these settings:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm ci`
3. Deploy. No `VITE_API_BASE_URL` or `VITE_ENABLE_SEED_DATA` variables are required.

The included `vercel.json` sends application routes to `index.html`, so routes such as `/students` also work when opened directly.

## Local development

```bash
npm install
npm run dev
```

## Data behavior

The app starts with sample records and saves edits to the browser's LocalStorage. Data is separate for each browser and device; there is no shared account system or cloud backup. **Restore sample records** resets the current browser's data.

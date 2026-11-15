# STUDENTOS Frontend (standalone copy)

Run from this folder (original `D:\studentos` is unchanged):

```bash
npm run dev
```

Open **http://127.0.0.1:5174/**

## Sample viewer login (no API)

Use these hardcoded credentials to open the dashboard for frontend demos:

- **Email:** `demo@studentos.local`
- **Password:** `DemoViewer123!`

This is a frontend-only sample session. It does not call or require the original API.
A fresh demo login opens **Create your first semester** first. Semester/course you enter appear on Overview until you refresh the page (in-memory only; no API).

## Notes

- Workspace packages: `apps/web` + `packages/shared`
- Vite listens on `127.0.0.1:5174`

## Scripts

- `npm run dev` — Vite for `@studentos/web`
- `npm run build` — build shared, then web

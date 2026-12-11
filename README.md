# BloodLink ModelX

BloodLink for the ModelX hackathon: donor app, staff dashboard, admin portal, and PostgreSQL API.

## Run locally

Requires Node.js 24.14 or later and PostgreSQL.

```powershell
npm.cmd ci --prefix backend
npm.cmd ci --prefix web-dashboard
npm.cmd ci --prefix mobile-app
npm.cmd run setup
npm.cmd start
```

- Dashboard: http://localhost:5273
- Donor browser preview: http://localhost:8181
- API health: http://localhost:4100/api/health

Stop the apps with `npm.cmd stop`.

Local configuration is in ignored `backend/.env`, `web-dashboard/.env.local`, and `mobile-app/.env.local`. Configure a separate ModelX database; never point this copy at the original BloodLink database.

The current local installation uses `bloodlink_modelx_combined`. Setup preserves existing accounts and applies pending migrations without reseeding them. A fresh setup creates its own private local database.

Private database recovery snapshots are in ignored `.qa-private/database-backups/`. Database records, credentials and uploads are excluded from Git.

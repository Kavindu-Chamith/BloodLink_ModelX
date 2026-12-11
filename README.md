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

The private Jayami handoff restores database `bloodlink_modelx` into an isolated local PostgreSQL instance on port 5483. Existing BloodLink account passwords are preserved. Follow the outer handoff instructions for the first restore; subsequent setup applies pending migrations without reseeding restored accounts.

Backups and previous local files remain under ignored `.qa-private/`. These local files are required to reproduce the restored data; they are excluded from Git along with credentials and uploads.

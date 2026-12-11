# BloodLink ModelX development guide

BloodLink has an Express/TypeScript/PostgreSQL backend, a Vite/React staff and
administrator dashboard, and an Expo donor app. Read each package.json before
running commands. Do not upgrade unrelated dependencies during setup.

## Initial private handoff

For the explicitly authorized Jayami baseline import, the complete recipient
workflow is in the outer package's AGENTS.md. In its intended checkout location
work/BloodLink_ModelX, that file is ../../AGENTS.md. Follow that workflow for the
initial restore and jayami commit/push. This repository alone does not include
the private backup, portable PostgreSQL binaries or Google Maps keys.

For later development, commit/push/deploy only when the user authorizes it.
Do not invent authorship or change commit dates for supplied code.

## Development

- Use npm.cmd and npx.cmd on Windows. Node.js >=24.14 is required.
- The root npm.cmd start launches API 4100, dashboard 5273 and donor preview 8181.
- npm.cmd stop stops the apps and a managed private database, when configured.
- Root setup applies migrations; it preserves already-restored accounts.
- Initial private restore uses the outer tools/setup-local.cjs, not reseeding.
- The private recipient database uses loopback port 5483 by default and database
  bloodlink_modelx. Existing system PostgreSQL services must remain untouched.
- Migrations/schema are in database/. Add a new migration after 016 when needed;
  never edit an already-applied migration.
- backend/.env, frontend .env.local files and .qa-private are ignored. Never
  commit private database backups/records, keys, uploads or local credentials.
- Maps configuration remains in ignored frontend .env.local files. Real Maps
  needs key restrictions allowing actual origins. Preserve exact coordinates;
  never fabricate pins or weaken key restrictions to hide a failure.
- Run backend build and test scripts from backend. Tests create disposable
  databases using TEST_DATABASE_URL; never mutate restored app tables for tests.
- Run dashboard build, test and lint scripts from web-dashboard.
- Run mobile type-check, test:maps, test:profile and test:activity separately
  from mobile-app. Expo web export is run from mobile-app as well.
- `npm.cmd test --prefix mobile-app` runs the complete mobile unit test suite,
  including API-backed request behavior; request tests must not expect demo data.
- Windows execution sandboxing can cause CDP Runtime.enable timeouts. Browser
  checks passed with approved execution outside that sandbox; use that route
  when needed rather than weakening browser assertions or assuming a pass.

## Product rules

Preserve authentication, current-database role/session checks, mandatory password
changes, transaction/audit behavior, and institution/district scoping. Donor
matching requires approved requests, selected blood-group membership, saved
coordinates, consent/availability and applicable eligibility checks. Attendance
and collection are separate; only actual collection creates a donation. Inventory
is reported separately. Notification clearing hides notices without deleting
the request/mission source records. Health messages/documents remain private.
Do not substitute mock production data to satisfy an obsolete client test.

## Review

Preserve uncommitted work. Use focused source changes and relevant checks. The
repository includes scripts/check-staged.cjs to reject accidentally staged
private/generated files on any branch. Keep validation artifacts under .qa-private.

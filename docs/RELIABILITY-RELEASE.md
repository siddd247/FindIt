# Nearbuy targeted reliability release

Baseline: clean `main` at `0b30a865f56d850a8da3119f54f61a97b5d526cb`.
Candidate: uncommitted changes on `nearbuy-reliability-stabilization`.
No commit, push, merge, deployment, production environment change, production write, new dependency, database migration, or UI change was performed.

## Release status: BLOCKED

The candidate passes local tests and builds. Production persistence, environment configuration, presentation ownership, and Vercel Preview have NOT been verified. Keep the existing production deployment until those gates pass. Do not merge/push this branch to trigger an automatic deployment yet.

## Issue status and phase gates

| Issue | Confirmed at baseline | Minimal change | Evidence |
| --- | --- | --- | --- |
| Shop ownership | Yes: two GET handlers reassigned and activated hardcoded shops based on broad email patterns | Removed claiming; preserved existing explicit admin linking, registration and ownership checks | Phase 1: 6 targeted tests passed; build passed |
| Storage persistence | Yes: missing cloud credentials selected temporary disk on Vercel | Vercel requires Turso and Cloudinary; explicit local/mock overrides are rejected there; partial cloud configuration fails clearly | Phase 2: 14 targeted tests passed, including isolated build with unusable cloud credentials; separate production build passed |
| Login/session reliability | Yes: missing DB rows could be reconstructed from signed cookies | New logins use 32 random bytes; only SHA-256 digests are stored; removed reconstruction and public fallback signing key | Phase 3: 4 integration tests passed; build passed |
| Approval synchronization | Yes: shop directory allowed stale cached moderation results | Changed only directory API to existing default `Cache-Control: no-store` | Phase 4: 14 targeted tests passed; build passed |
| Startup repair | Yes: Vercel repair used const helpers before initialization and silently caught the failure | Removed hardcoded ownership repair, without running it | Phase 5: 8 targeted tests passed; build passed |

## Changed files

- `local/server.mjs`: removes ownership claiming/startup repair/session reconstruction; uses the image-provider selector; issues opaque tokens; disables shop-directory data caching.
- `local/shop-offers.mjs`: removes email-based claiming from workspace GET.
- `local/database.mjs`: rejects Vercel SQLite fallback and incomplete hosted database configuration.
- `local/image-storage.mjs`: adds a small provider selector; preserves upload/read/delete adapters and `/uploads/<uuid>.jpg` behavior.
- `local/admin-auth.mjs`: issues opaque admin tokens and requires existing DB sessions; retains timeout, cookie, hashing, logout and role behavior.
- `tests/admin-operations.test.mjs`: tests previously matching email patterns cannot claim or activate existing shops; owner relationships remain unchanged.
- `tests/database-adapter.test.mjs`: tests missing/partial hosted configuration and rejection of explicit Vercel SQLite override.
- `tests/image-storage.test.mjs`: tests hosted configuration and local upload/read compatibility.
- `tests/session-reliability.test.mjs`: tests separate handler processes sharing isolated SQLite, role separation, logout, inactivity/absolute expiry, malformed cookies and stored legacy-cookie compatibility.
- `tests/shop-lifecycle.test.mjs`: tests moderation API cache headers, exact buyer price/status, image bytes and logout after restart.
- `tests/startup-reliability.test.mjs`: regression guard against hardcoded startup/GET ownership repair.
- `docs/RELIABILITY-RELEASE.md`: this evidence and release procedure.

## Final verification

- Baseline `npm.cmd test`: 105 passed, 0 failed, 1 skipped.
- Final `npm.cmd test`: 110 passed, 0 failed, 1 skipped (111 total).
- `npm.cmd run build`: passed after each phase and after the final full suite. This command compiles shared TypeScript, checks generated JS syntax, and smoke-tests the built HTTP application using temporary local storage. It does not need cloud credentials.
- Direct `node --check` on edited backend modules and the new session test: passed.
- `npm.cmd run lint -- --format json --output-file .local/reliability-lint.json`: failed with 41 errors and 20 warnings in unchanged code. Errors are in the retained `app/` scaffold, `lib/rules.ts`, `lib/server.ts`, and `tests/rules.test.ts`. These were not broadened into this stabilization task.
- ESLint baseline-versus-candidate comparison of every modified JS file: 0 errors and 0 warnings for both. Both new test files also have 0/0. The repository-wide lint findings are outside changed files.
- `git diff --check`: passed.
- `local/seed.sqlite` Git blob hash matches baseline (`3d6835191ec33f9848d17f972e8d32938e52ae39`); no tracked DB or backups changed. Tests wrote only their isolated fixtures.
- Existing Vercel configuration, API entrypoints, module format, runtime version, dependencies, migrations, frontend and static routing remain unchanged. The configuration still uses `framework: null`, `npm run build`, and the existing Node Function routes; no `.next` output is required.
- Node prints its existing experimental TypeScript-stripping warning during build; it is not a build failure.

PowerShell blocks `npm.ps1` in this environment, so `npm.cmd` was used without changing execution policy.

## Seven-step demonstration evidence

These are automated API/Function-harness checks with synthetic data, isolated local SQLite, and mock image storage. They are NOT a browser or real-cloud acceptance test.

| Step | Local API result | Evidence |
| --- | --- | --- |
| Owner login | PASS | Owner signup/login, correct workspace, unrelated owner denied; session test verifies separate handler processes |
| Edit stock | PASS | Owner saves price/status; unauthorized owner rejected; pending inventory editing remains enabled |
| Refresh/persistence | PASS | Separate handler process/restart reads saved price and authenticated owner from the same isolated DB |
| Admin approval | PASS | Normal authenticated admin endpoint approves a synthetic pending shop; owner cannot approve |
| Buyer finds shop | PASS | Legacy search, grouped model comparisons, shop catalogue and directory reflect approval/rejection/reapproval; exact variant has expected price/status |
| Image loads | PASS | `/uploads/` returns `image/jpeg` and exact fixture bytes after restart, using the mock filesystem adapter |
| Logout | PASS | Session lookup becomes null and protected read/write endpoints return 401 |

Browser interaction, Vercel Preview, live Turso/Cloudinary connectivity and persistence: NOT VERIFIED in this task. The existing opt-in cloud integration test was skipped because this terminal has no cloud credentials. No production write credentials were requested or used.

## Sessions and compatibility

A separate `SESSION_SECRET` is unnecessary with random opaque tokens and shared DB-backed sessions. The application no longer signs or reconstructs cookies, so no new secret variable is introduced. Existing four-part signed cookies remain accepted while their stored hash record is valid; removing/expiring the DB record makes them invalid. Password hashes and user accounts are unchanged.

If production currently relies on isolated temporary SQLite copies, users/accounts/sessions created only in those copies are not automatically moved into Turso by this patch. Do not attempt to solve that by deploying first. Establish the authoritative database and preserve any needed data through a separately approved process. No database migration or data transfer was performed here.

## Required environment verification before release

No connected Vercel configuration tooling was available. Presence or validity of production values is NOT VERIFIED. Never paste secrets into chat or commit them.

In Vercel project Settings -> Environment Variables, verify the relevant target environment has:

- `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` for the intended persistent database.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` for the intended image account.
- If set, `NEARBY_DATABASE` must be `turso` on Vercel.
- If set, `IMAGE_STORAGE` must be `cloudinary` on Vercel.
- Preserve any existing `CLOUDINARY_PUBLIC_ID_PREFIX`; changing it could hide existing uploaded images.
- Vercel supplies `VERCEL=1`; do not use a local-storage override there.

Do not change production variables as part of verification. If values are missing, obtain approval before configuring them. This candidate deliberately fails initialization with credential-name-only errors rather than falling back to temporary storage. The current backend eagerly initializes storage at module load, so missing required runtime configuration prevents the Function from starting. Build checks remain isolated and pass without credentials. Do not deploy without verifying configuration.

Optional existing seed settings and first-time admin setup are not changed by this patch. No seed/reset/cleanup command should be run against production.

## Presentation account assignment

The actual intended account/shop pair is not confirmed. No production ownership was modified. Use the existing `/control` shop-user management interface to inspect the current assignment. If correct, leave it unchanged.

For an explicitly approved reassignment, use the existing authenticated `POST /api/admin/catalog/link-shop-user` workflow with:

```json
{"user_id":"<confirmed account id>","shop_id":"<confirmed shop id>","expected_owner_id":"<current owner id or null>"}
```

Pass actual JSON `null` for an unassigned owner. Do not execute this without confirming both IDs and approval to change the current assignment. The endpoint checks admin authorization and stale assignments, writes an audit entry, and keeps approval separate. The existing UI supports this workflow without a manual SQL update.

## Preview and manual acceptance gate

1. Review this branch's diff and approve any subsequent commit/push/Preview action separately.
2. Preview must use a separate disposable Turso database and Cloudinary test prefix/account. Do not point preview writes at production.
3. Keep Framework Other, Node 24.x, and the existing build/rewrites. Do not set `.next` as Output Directory or change `vercel.json` for this patch.
4. With dedicated test accounts, perform owner login -> save stock -> refresh -> approve a pending fixture in `/control` -> search the exact buyer variant -> load the image -> logout and confirm protected access is denied.
5. Repeat persistence checks after a Preview redeployment and independent browser requests. Check image retrieval and owner/admin session continuity.
6. Buyer data updates on the next successful fetch/refresh. Owner status already polls every 15 seconds and on focus; admin counts already poll every 15 seconds. No new polling was added.
7. An older cached directory response from before release may remain until its previous cache window expires (60 seconds plus up to 300 seconds stale allowance). Hard-refresh during acceptance testing. New directory responses are `no-store`; static asset caching remains intact.
8. Only after real-cloud/Preview checks and account assignment confirmation should a production release be considered for explicit approval.

## Rollback

No deployment was performed, so the live site needs no rollback. The candidate is isolated on `nearbuy-reliability-stabilization`; `main` still points at the baseline commit.

To discard these uncommitted changes later, first save/review any additional edits. Restore only the nine modified files listed above from `0b30a86`; remove only this new release document and the two new test files if they have no later edits. Do not use `git reset --hard`, `git clean`, or blanket filesystem deletion. Do not restore/delete any database, upload, environment file, or backup. If these changes are committed later, revert only that stabilization commit. For a future approved deployment rollback, preserve the previous Vercel deployment and promote that known deployment back without changing database contents.

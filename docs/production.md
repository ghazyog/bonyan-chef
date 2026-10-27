# Production release and recovery

Status: local build only. No Cloudflare resources were created, no source was pushed, no Worker was published, and no bot was connected. User approval currently covers implementation/local review, not release. Account/bot identity and actual HTTPS origin are unverified.

## Configuration (names only)

- Worker name: `bonyan-chef`; bindings: `DB`, `KV`, `ASSETS`.
- `BOT_USERNAME`: plain bot username without @.
- Secrets: `SESSION_SECRET`, `BOT_TOKEN`, `WEBHOOK_SECRET`, `ADMIN_IDS`.
- Local-only: `DEV_LOGIN`. Never push this to Cloudflare.
- D1 and KV IDs in `wrangler.jsonc` are zero development placeholders. Replace them with the intended account's real resources only after approval.
- Frontend has no provider secret or `VITE_*` credential. Build output is ignored and may contain `.dev.vars` for local preview; do not publish that file as an asset or archive it.

## Before release

1. Complete the local owner/user review and obtain explicit approval for hosting resource creation, deployment and the selected live bot connection.
2. Run `npm run typecheck`, `npm run lint`, `npm test`, browser checks and `npm run build`; inspect `npx wrangler deploy --dry-run --outdir .dry-run` output. The dry run does not publish.
3. Review `docs/verification.md`, recipe provenance and remaining device/evaluation checks. Review current quotas below; free-tier use is a target, not unlimited guaranteed capacity.
4. User completes Cloudflare login and creates/selects the bot through the verified BotFather account. User enters BOT_TOKEN in local `.dev.vars`, never chat. Run `npx wrangler whoami` and `npm run bot:check`, and confirm the intended account and bot identity. Scripts must not print credentials.
5. Reuse intended existing DB/KV resources if present. Otherwise, after resource approval, run `npx wrangler d1 create bonyan-chef` and `npx wrangler kv namespace create KV`. Record returned IDs in config, preserving binding names.
6. If a live DB exists, export and verify a backup before migrating: `npx wrangler d1 export DB --remote --output <private-backup-path>`. Keep that export private and out of Git. Never reseed existing user data.

## First release, only after authorization

1. Apply `npm run db:migrate:remote` to the verified target. Run `npm run db:seed:remote` only for the new/empty catalog when approved. The original migration and `0001_cooking.sql` are retained; Drizzle snapshots are synchronized.
2. Run `npm run deploy`, which builds and publishes the Worker plus frontend assets.
3. Run `npm run secrets:push` for the initial secret setup. It creates a separate production SESSION_SECRET and invalidates existing sessions when rerun; do not repeat casually for normal deployments. Never push DEV_LOGIN.
4. If initial deployment precedes secrets/migrations, keep auth/admin/bot closed and do not announce readiness. Missing/short SESSION_SECRET prevents creation of sessions, unconfigured bot webhooks are rejected, and absent production DEV_LOGIN makes its POST unavailable.
5. Once the actual HTTPS origin is healthy, connect only the approved bot with `npm run bot:setup -- https://<actual-origin>`. This mutates webhook/menu configuration and is separate from local testing. Record bot identity, Worker version, source commit and migration versions in PROGRESS.md.

## Release acceptance

- `/`, published `/recipes/<id>`, `/api/health`, `/api/catalog`, `/manifest.webmanifest` and `/sw.js` return expected content/status. Unknown/private recipes return 404 and no draft data. Unknown APIs return JSON 404.
- Static and Worker HTML have restrictive CSP, worker-src self, nosniff and referrer protections. The localhost-only inline-script allowance exists solely for Vite HMR when local DEV_LOGIN is enabled; production retains the strict policy.
- Guest cooking needs no login. Anonymous owner mutations fail. Expired/tampered/future Telegram data fail; valid owner sessions work and a removed ADMIN_IDS entry loses access.
- POST `/api/auth/dev-login` returns 404 on production. POST `/bot/webhook` without the secret returns 403.
- Test a full dish, touch dragging, keyboard Add, camera controls and PNG/fallback on desktop and a real Telegram mobile client. Test safe-area/keyboard behavior and suspend/resume.
- Install the HTTPS PWA on a supported phone, prepare the complete offline pack, disconnect, reload, recommend, cook and export. Confirm private endpoints never enter caches.
- Stage an update while another client is cooking. A waiting service worker must not activate/reload automatically; after leaving cooking, user approves the update. Confirm the old client can still load required previous-version files.
- Verify owner draft/publish/archive and new catalog version visibility; an already-started session retains its copied revision.

## Updates and rollback

For normal approved updates, run checks and `npm run deploy`. For schema changes, use additive `npm run db:generate` output, inspect SQL, back up, migrate in a sequence compatible with old and new Worker versions, then deploy. Do not delete applied migrations or reseed production.

Record deployed versions. Use Wrangler's version/deployment list and rollback command for the verified target if code rollback is needed. A Worker rollback does not undo D1 schema or data changes; prefer forward fixes when an old version is schema-incompatible. Recheck catalog/auth/bot health and offline updates after recovery. Never rotate SESSION_SECRET unintentionally during rollback.

## Limits reviewed on 2026-10-27

Official references (recheck before release):

- [Worker limits](https://developers.cloudflare.com/workers/platform/limits/): Free currently lists 100,000 dynamic requests/day, 10 ms CPU/request, 128 MB memory; static assets allow 20,000 files and 25 MiB per file. API parsing/validation and database usage need measurement under the intended traffic.
- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) and [pricing](https://developers.cloudflare.com/d1/platform/pricing/): Free per-database storage is 500 MB, aggregate storage 5 GB, and daily row read/write allowances also apply.
- [KV limits](https://developers.cloudflare.com/kv/platform/limits/): Free currently lists 100,000 reads/day, 1,000 writes/day, 1 GB storage and one write/second to the same key. Covers and one-time owner links consume these operations.

Measured bundle and pack sizes are recorded in docs/verification.md. The offline pack has an application limit of 40 MiB. No production throughput, universal frame rate or monthly cost is claimed from local tests.

## Dependency review

The inherited toolchain reported an Undici high-severity advisory. A compatible 7.30.1 override removed it. Four moderate development-only audit findings remain through drizzle-kit's legacy esbuild loader; npm suggests a breaking downgrade, which was not applied. The production dependency audit is checked separately. Keep local development bound to localhost and review upstream updates before release.

# Local verification — 2026-10-27

Scope: local Windows development and built Cloudflare Worker/PWA, with installed Microsoft Edge via Playwright. No remote deployment, bot configuration or cloud resource creation was performed.

## Passed checks

| Check | Evidence |
| --- | --- |
| TypeScript | `npm run typecheck` passes. |
| Lint | `npm run lint` passes; 55 source/test files checked. |
| Unit tests | `npm test`: 17 tests in three files pass. |
| Build | `npm run build` produces Worker and static assets. |
| Packaging | `npx wrangler deploy --dry-run --outdir .dry-run` passes; 82 static files, no upload/deployment. |
| Schema generation | `npm run db:generate`: no changes after synchronizing the additive migration snapshot. |
| Browser suite | Six tests pass together on the built app at localhost:5175 (1.8 minutes). |
| Private data boundary | Anonymous owner access rejected; drafts/archives unavailable publicly; invalid webhook and invalid schema rejected; unknown API returns JSON 404. |
| Secrets | Local secret values checked against emitted browser JS/CSS without printing them: no matches. `.dev.vars`, build output, local state and review screenshots are Git-ignored. |

Unit coverage includes Arabic/English parsing and unknown input, explicit unit conversion and incompatible units, serving scale, known shortage versus unknown quantity, hard constraints and exclusions, substitutions, deterministic ranking, visual/step schema invariants, and wrong/duplicate/stale/restart cooking transitions. Auth tests verify signed data, tampering, expiry and future timestamps. Evaluation tests regenerate the provisional report.

Browser coverage:

- Server/shared-ranker agreement, guest privacy and real D1 owner draft/publish/archive validation.
- All eight recipes completed using keyboard Add controls and exported through the actual WebGL canvas.
- 360px pointer dragging, outside-drop rejection and reduced-motion behavior.
- Pantry phrase, missing ingredient, shopping, confirmation, wrong-step rejection, full shakshuka, PNG export and owner login.
- Explicit offline pack preparation on the production build, disconnection and reload, recommendations, lazy 3D cooking and PNG export. Cache inspection excludes private/auth/admin/bot requests.
- Desktop/360px screenshots, no horizontal overflow on inspected mobile surfaces, real structured owner editor and no uncaught browser page errors.

Visual evidence lives locally under `.impeccable/review/` (ignored). Bundled `public/dishes/*.png` are exports from the application's own procedural renderer, not external photographs. Independent review and any correction verification are in `design-review.md`.

After the review's geometry and placeholder corrections, all eight cooking/export journeys and desktop/mobile visual checks passed again (two tests, 1.2 minutes). The corrected production build also passed the offline test again (18.9 seconds). Final raster provenance was embedded as metadata only; a scan reports 21 rasters and zero missing origins, and the app was rebuilt. No subsequent visual or behavioral changes were made.

## Measured size and dependency limits

Final production build: initial JS 386.98 kB / 119.05 kB gzip; lazy 3D chunk 936.69 kB / 249.32 kB gzip; CSS 26.70 kB / 6.65 kB gzip; Worker dry-run 421.25 KiB / 97.67 KiB gzip. The large-chunk warning is expected for the lazy Three.js renderer; it is not loaded for the initial pantry screen.

Final offline manifest including raster provenance metadata: 70 entries, 2,404,492 bytes of local static files, plus dynamic catalog/HTML/manifest responses. Application cap: 40 MiB. Browser quota and eviction remain device-dependent.

Dependency audit: zero production vulnerabilities. Four moderate development-only findings remain in drizzle-kit's inherited esbuild loader chain; the suggested breaking downgrade was not applied. An Undici override removes the inherited high-severity finding. See `production.md`.

## Explicitly unverified

- Real Telegram mobile clients, physical-device touch/keyboard/safe-area behavior, HTTPS PWA installation and file sharing.
- Physical-device frame rate, low-end GPU/memory use and sustained production traffic. No 30 FPS or production-capacity claim is made.
- Staged old/new service-worker update rollout with a client actively cooking. Deferred activation is implemented; release acceptance still requires this staged test.
- Human-reviewed recommendation labels or real-user satisfaction. The 20 scenarios and labels are synthetic and provisional; `evaluation.md` states denominators and limitations.
- Actual cooking of recipes, precise nutrition, pricing, cross-device personal sync and production account configuration.

Browser tests create and archive one local fixture with ID `review-draft`. It can be removed by exact-ID local SQL after testing; never run the suite against production. The app's eight supplied recipes and any owner edits must remain intact.

Handoff cleanup removed only `review-draft` from the local database and incremented the catalog version. Confirmed eight recipes remain. The development server stays available at localhost:5174; the temporary production test server on 5175 was stopped.

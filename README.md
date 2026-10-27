# Bonyan Chef | بنيان شيف

Arabic-first Egyptian meal recommendations and an interactive procedural 3D kitchen, built from `motalim-ai/free-web-telegram-pwa` at `2fc87c7430a8ca228121045e5eed635543b129fe`.

## Run locally

Use Node 22+ and npm. In PowerShell:

```powershell
cd "F:\My Projects\ZProjects\IRS Bonyan Chef\foundation\projects\tabkha"
npm ci
npm run setup # first setup only: creates local secrets, migrates and inserts seed data
npm run dev
```

Open http://localhost:5174 and http://localhost:5174/admin. The owner screen offers local-only demo login. This workspace has already been initialized; use `npm run dev` directly. No Telegram token, Cloudflare login or paid API is needed to cook locally.

`npm run setup` includes seeding. Do not use it as a general database reset. Seeds use insert-if-absent and do not overwrite owner edits. For later schema changes use `npm run db:generate`, inspect the new migration, then `npm run db:migrate:local`. Never remove applied migrations or valuable local state.

## Implemented journey

- Select ingredients or parse supported Arabic/English names. Unknown text remains visible; quantities are edited explicitly, never guessed from bare names.
- Set servings, total time, available equipment, excluded ingredients and allowed additional types. Required salt/oil/water must be confirmed.
- Get explainable recommendations from D1 through the server ranker. Offline mode uses the same function and a validated catalog snapshot.
- Review missing ingredients, quantities and approved substitutes. A shopping entry never becomes pantry stock automatically. Optional excluded toppings are omitted.
- Cook using pointer dragging or accessible Add buttons. The reducer rejects wrong/duplicate additions, blocks missing inputs and ignores stale animation completion events. Preview mode never changes the pantry.
- Finish with a rotatable dish, camera reset, PNG download and file-sharing/image-preview fallback. A refresh restarts the current simulation; pantry/preferences/saved meals persist on the device.
- Maintain ingredient aliases/units, recipe steps/substitutions, cover images, drafts/publication/archive and branding in the protected owner dashboard. Scene presets are validated server-side. A session uses the recipe revision copied when cooking starts.

Eight variants: shakshuka, quick cooked-bean ful, koshari, dried-fava taameya including its eight-hour soak, lentil soup, vegetable-broth molokhia with rice, vegetarian potato tray, and vermicelli rice explicitly marked as a side.

## Checks

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e # requires app on 5174; installed Edge is the configured test browser
npx wrangler deploy --dry-run --outdir .dry-run
```

For the built PWA and its offline test:

```powershell
npx wrangler dev --config dist/bonyan_chef/wrangler.json --port 5175 --persist-to .wrangler/state
# in another terminal
$env:TEST_BASE_URL='http://localhost:5175'
$env:TEST_OFFLINE='1'
npm run test:e2e
```

`npm test` also regenerates `docs/evaluation.md` from 20 fixed scenarios. Their acceptable labels still require human review; the document does not claim real-user validation. Browser tests use a disposable local catalog entry named `review-draft`, then archive it. Never point this suite at production.

## Architecture

- `src/shared`: Zod contracts, ingredient normalization, quantity availability, deterministic ranker, cooking reducer and supported visual registry; no DOM/WebGL imports.
- `src/client`: React/Router/Tailwind shell, Arabic pantry/recommendation/review screens, lazy cooking and owner routes. Local device data uses a versioned validated record.
- `src/client/scene`: one demand-rendered Three/Fiber canvas, instanced food pieces and procedural cookware. DPR is capped at 1.5; reduced motion and hidden-tab pauses are respected.
- `src/worker`: Hono, retained Telegram signature/session checks and owner middleware, public catalog/recommendations, protected editing, KV image handling, bot and share metadata.
- `drizzle`: original migration retained plus additive cooking tables and synchronized Drizzle snapshot. Legacy empty commerce tables remain for migration compatibility; commerce routes/UI/bot callbacks are removed.
- `public/sw.js`: only public catalog/recipe GET caching, no private/admin/auth/bot caching. The explicit offline pack downloads all generated local assets before reporting readiness. The pack is capped at 40 MiB; updates wait for a user action outside cooking.

## Offline and production limits

Use **جهّز الطبخ دون اتصال** in the built app, while connected. The dev server intentionally does not register a service worker. Device storage can be evicted by the browser; preparation is not a permanent storage guarantee. Admin editing stays online-only. Uploaded cover photos are optional online assets; offline dish previews use the bundled procedural imagery.

The current build is local, not deployed. Real Telegram mobile navigation, physical-device touch gestures, PWA installation and staged update rollout require an approved HTTPS release and device testing. Do not infer cross-device sync from Telegram login. See `docs/production.md` for release gates, configuration and rollback steps, and `PROGRESS.md` for measured verification.

The 3D scene is illustrative, not a prediction of real cooked food. Recipes were checked against the linked sources and written in original language; they have not been kitchen-tested in this session. Precise nutrition, live prices, grocery ordering and LLM integrations are outside this release.

## Source control

This folder is an independent local Git repository because upstream ignores `projects/`. Secrets, dependencies, builds and local D1/KV state are excluded. `dist/` may contain a local `.dev.vars` copy produced by the Cloudflare build plugin; never distribute that directory as a source archive. No remote or source push has been configured. Retain `LICENSE` and `ASSET_LICENSES.md`.

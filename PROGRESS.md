# Bonyan project progress

## 2026-11-29 · Bonyan Nutrition

- The requested plan covered catalog and nutrition data, portion logging, daily goals and history, then desktop, mobile and offline verification. The project now opens on the Arabic nutrition diary at [the local app](http://localhost:5174/).
- The Egyptian directory includes the eight supplied overhead cutouts with silhouette shadows. The meal detail scales all eight nutrition values by edible weight or serving multiplier. The source table matches 224 official USDA SR Legacy values for 28 ingredients.
- The diary records meals by type and local date, including manual nutrition labels. It preserves original portion values and effective-dated personal targets. The seven-day view shows recorded energy or protein. The owner can publish and edit portions or upload matching transparent photographs.
- Personal history and goals use this browser's storage. The production offline pack supports logging and reopening without a connection. The public interface and bundled assets now use the nutrition flows and photographs. Legacy recipe API responses are retained for existing clients.
- Production build, lint and all 18 unit tests pass. Eight browser tests cover logging, goal changes, edit and delete, manual labels, the eight plates, carousel, owner publication and offline use. Checked layouts at 1440, 390 and 360 px. Tested the additive database migration against fresh, seeded and owner-edited catalogs. The production build also passed the offline diary test on the local app link.

## 2026-11-28: GitHub upload

- User authorized running the app and uploading its source to GitHub, selecting account `ghazyog`. Created private repository https://github.com/ghazyog/bonyan-chef and pushed the application to `master`; this does not deploy Cloudflare or connect Telegram.
- Local server started on port 5174. Both desktop/mobile meal browser tests passed. Upload candidate scan found no credential-pattern matches or sensitive environment files in tracked history; local secrets, database state and build output remain excluded.
- Updated README with portable clone and first-run instructions. Personal editor workspace file excluded from upload.

- 2026-10-27: user approved the implementation plan and local development.
- Stage 5: implemented and running locally for user review. No deployment, Cloudflare resource creation, live bot connection or source push authorized or performed.
- Upstream: motalim-ai/free-web-telegram-pwa at `2fc87c7430a8ca228121045e5eed635543b129fe`. Original template and supplied input files preserved; MIT license retained.
- Public identity: Bonyan Chef / بنيان شيف. Arabic-first RTL; technical directory `tabkha` follows the supplied workflow.
- Approved scope delivered: validated ingredient/recipe contracts; bilingual pantry; deterministic quantity-aware recommendations; review/shopping/preview; eight procedural 3D dishes; accessible cooking and PNG export; protected owner editor; bot/Telegram adaptations; PWA/offline pack; reproducible provisional evaluation.
- Local D1 initialized with 30 ingredients and eight recipes. Original migration retained and additive cooking migration applied. Seeds insert absent rows without overwriting owner edits.
- Personal pantry/preferences/shopping/saved/feedback are device-local. No paid API, LLM or account required for guest cooking. Illustrative scenes and sourced recipe instructions do not represent physical kitchen testing.
- Independent local Git repository, no remote destination selected. Secrets, build output and local state excluded.

## Verification

Typecheck, lint, 17 unit tests, production build and deployment dry run pass. Six Edge browser tests pass, covering API/owner validation, all eight cooking/export journeys, narrow-screen dragging, complete hero journey, prepared offline reload/cooking/export, and visual evidence. The final visual review and measured limits are recorded in `docs/verification.md` and `docs/design-review.md`.

Independent finish review returned **ship for local review** after corrected potato geometry, soup previews and placeholder contrast. `DESIGN.md` and `.impeccable/design.json` document the implemented visual system. All 21 shipping raster assets carry embedded origin metadata. Final targeted visual/export and offline tests passed; the local test fixture was removed, leaving the eight supplied recipes.

## Next gate

User reviews http://localhost:5174 and http://localhost:5174/admin (local demo login). Address requested changes before asking separately about publication. Real Telegram clients, physical phone installation/touch/performance, staged service-worker updates, production accounts and human-reviewed evaluation labels remain pending. Account setup is not a prerequisite for local review.

## 2026-11-06: Egyptian dish orbit carousel

- Added /meals and integrated the supplied orbit interaction into pantry recommendations using the eight real catalog recipes, Arabic/RTL, existing saved/feedback state and recipe review actions.
- Configured shadcn-compatible components/ui aliases and theme variables; installed GSAP, Lucide and class utilities. Details: docs/dish-orbit-carousel.md.
- Added two credited local Unsplash photographs with origin metadata; six other meals retain existing illustrations. Added JPEG/WebP files to offline packing.
- TypeScript, lint (61 files), production build and 17 unit tests pass. Four browser tests passed for carousel desktop/mobile and existing hero/visual journeys. After correcting the test environment, the final production offline reload/cooking/export test passed (13.7 seconds). Final carousel and visual tests passed again after both review fixes; fresh reviewer scored both resolved (SHIP).
- Local work only; no publication or remote database changes.

## 2026-11-07: User-supplied meal photography

- Replaced all eight meal images with the user's transparent top-view PNGs, including carousel thumbnails and saved recipe cards. Original source files and image pixels are preserved.
- Removed the added circular plate border/background and thumbnail clipping. Soft CSS drop shadows follow the dish silhouettes.
- TypeScript, lint and production build pass. Three carousel/visual browser tests pass; desktop and 360px mobile screenshots visually verified. All eight new assets have alpha transparency and embedded origin metadata.
- App remains available locally at http://localhost:5174/meals. No publication or remote data changes.

## 2026-11-29 — Nutrition atlas and kitchen

- Added the supplied scrolling Glyph Portal at the entry point, the Egyptian orbit on scroll, and a responsive Arabic workspace with a desktop sidebar. The diary is directly accessible at `/diary`.
- Imported FNDDS 2021–2023 and SR Legacy ingredient values and 1,743 mixed-dish profiles. The atlas combines these records with 28 ingredient-based international recipes and the current Egyptian menu. The checked-in catalog covers 27 named cuisines with the eight seeded Egyptian dishes.
- Implemented gram-based ingredient and recipe portion entry, cooked yield, eight nutrients, portion logging and food-name aliases. The atlas includes 9,521 ingredient profiles and 1,779 dishes with the seeded menu.
- Added three overhead world plates and a lightweight welcome strip from the supplied Egyptian cutouts. Asset provenance is recorded in `ASSET_LICENSES.md`.
- Added a server-side photo/name estimate route and an explicit ingredient review step. A missing OpenAI project key returns an actionable 503. Live cloud inference awaits secure project and key selection.
- Verification passed for the production build, lint, 20 unit tests and 12 browser tests. The offline pack was also exercised through the atlas into an editable recipe with networking disabled. Both 390 px and 1440 px captures were checked after the four visual corrections.

## 2026-11-29 — Full-screen plates and nutrition dashboard

- Connected the BONYAN word zoom directly to the live Egyptian carousel. The stage measured 1440 × 900 and 390 × 844 on matching viewports. Automatic rotation, pause, resume and keyboard navigation were checked in the browser.
- Integrated the supplied Fernly dashboard frame and card grid with the nutrition diary, goals, daily totals and real meal history.
- Added 30 distinct generated overhead plate cutouts. The atlas gallery now opens 41 individually pictured dishes, including the eight Egyptian plates. Matching dishes retain their images in the kitchen and diary.
- Production build, lint, 20 unit tests and 13 browser tests passed, including the prepared offline pack.

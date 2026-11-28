# Bonyan Chef progress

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

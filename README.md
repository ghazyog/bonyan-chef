# تغذية بنيان | Bonyan Nutrition

An Arabic-first nutrition diary and recipe calculator. The welcome screen leads into eight Egyptian plates and the food atlas. The diary tracks energy, macronutrients, personal targets and seven days of intake.

## Run locally

From this folder, use Node 22.12+ and npm.

```powershell
npm ci
npm run setup
npm run dev
```

Open [the welcome screen](http://localhost:5174), [the diary](http://localhost:5174/diary), [the food atlas](http://localhost:5174/atlas), [the recipe calculator](http://localhost:5174/kitchen), [the meal directory](http://localhost:5174/meals) or [the owner dashboard](http://localhost:5174/admin). For an existing installation, run `npm run db:migrate:local` once after updating, then `npm run dev`. Setup only inserts missing seed records. The local demo login works on loopback. Telegram and Cloudflare credentials are optional for local use.

## Recording food

Choose a plate, enter its edible weight or a fraction of the reference serving, select the meal type and save. A 100 g shortcut makes comparing portions easy. You can also enter a food label with its reference and eaten weights. Change the date on the diary to log a past meal or set targets effective from that day. A logged meal stores a copy of its nutrient values, so future catalog edits preserve earlier totals.

The four personal targets are entered by the user. Energy is in kcal, sodium in milligrams and other nutrients in grams. Fiber, total sugars, saturated fat and sodium from incomplete labels display as unknown. The diary and targets use browser storage on the device and browser origin. Earlier saved dishes carry forward.

## Nutrition data and plate images

The eight initial portions are recipe estimates based on ingredient weights and [USDA FoodData Central SR Legacy](https://fdc.nal.usda.gov/download-datasets/). Each ingredient has an FDC ID and eight per-100 g values in `src/shared/food-reference.json`. Portion weights and assumptions for oil, salt, water and edible yield are in `seed/nutrition-meals.json`. The detail screen shows the calculation and links to individual food records. Adjusting an actual serving scales its entire nutrient profile. Preparation and household recipes can change its composition.

The owner dashboard publishes, archives or edits dishes and previews the calculated portion. Select a matching existing photograph or upload a cutout PNG/WebP photographed from directly above. The eight Egyptian plates are in `public/dishes/plates`. The atlas also includes 33 individually matched overhead world-dish images in `public/dishes/world`. Choose «عرض الكل» to browse the 41 pictured dishes. Diary values are retained if an owner archives the underlying meal.

## World food atlas and kitchen

The atlas bundles USDA FNDDS 2021–2023 mixed-dish profiles and ingredient weights, FNDDS ingredient nutrient values, SR Legacy foods and hand-assembled recipes in `seed/world-recipes.json`. The Egyptian owner catalog is added at runtime. Search supports original English descriptions, Arabic recipe names and common Arabic ingredient names. Cuisine labels and relative budget bands are editorial estimates. Named cuisines and the international group can be browsed separately.

In My Kitchen, choose the ingredient in the state you weighed it (dry, raw or cooked), enter edible grams, and add every ingredient including cooking fats. Total nutrient amounts are the sum of each weight times the ingredient’s reference per 100 g. A serving receives the fraction eaten of the final cooked recipe weight. Source dish profiles use USDA’s published values when logged directly. Editing the ingredients builds a new calculated recipe.

To refresh the checked-in data, install Python and openpyxl. Download the survey JSON archive and SR Legacy CSV archive from [FoodData Central](https://fdc.nal.usda.gov/download-datasets/) and the 2021–2023 Ingredient Nutrient Values workbook from [USDA FNDDS](https://www.ars.usda.gov/northeast-area/beltsville-md-bhnrc/beltsville-human-nutrition-research-center/food-surveys-research-group/docs/fndds-download-databases/). From the app directory run:

```powershell
python scripts/import-food-library.py survey-json.zip ingredient-nutrient-values.xlsx sr-legacy-csv.zip
```

The optional camera and dish-name estimate uses a Worker-side `OPENAI_API_KEY`. Configure it as a local Worker secret or via `wrangler secret put OPENAI_API_KEY` on the target deployment. In My Kitchen, the user previews a photo, explicitly sends it for estimation, reviews the ingredient matches and grams, then calculates a portion. The model proposes ingredients and weights. Food table records provide the nutrient values.

## Implementation and checks

The app uses React, TypeScript, Tailwind, Motion, GSAP and a Hono Worker with D1 and KV. The shadcn UI alias points to `src/client/components/ui`. Shared styles are in `src/client/styles.css`, and nutrition layouts are in `src/client/nutrition.css` and `src/client/kitchen.css`. The diary uses the supplied Fernly grid and cards in `src/client/components/ui/fernly-project-dashboard.tsx`, with Bonyan styling in `src/client/workspace.css`. The nutrition catalog uses `GET /api/meals` and the authenticated owner routes under `/api/admin/meals`. Previous recipe and recommendation HTTP endpoints are retained for existing clients. Old cooking links open the corresponding nutrition details.

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

Browser tests default to the local app on port 5174 and use installed Microsoft Edge. Use a local development database for owner tests. To test the production offline pack, first run `npm run build`, then:

```powershell
npx wrangler dev --config dist/bonyan_chef/wrangler.json --port 5175 --persist-to .wrangler/state
# In another terminal
$env:TEST_BASE_URL='http://127.0.0.1:5175'
$env:TEST_OFFLINE='1'
npm run test:e2e
```

Use **جهّز الوجبات دون اتصال** in the built app while connected. After preparation, the catalog, plates and diary can be reopened offline. Owner editing requires a connection. Keep local secrets, builds and D1/KV state out of Git. See `LICENSE` and `ASSET_LICENSES.md` for the retained template and image credits.

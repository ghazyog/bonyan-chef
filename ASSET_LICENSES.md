# Asset and source provenance

- Foundation code: motalim-ai/free-web-telegram-pwa, MIT; retained `LICENSE`, upstream commit recorded in README.
- `public/brand/`: user-supplied Bonyan Chef brand kit, copied from the workspace. Newly drawn SVG art is project-specific according to its README; the outlined wordmark derives from DejaVu Sans Bold. License: `docs/BRAND_FONT_LICENSE.txt`. No original reference-board raster is shipped as application UI.
- Manrope and Tajawal: self-hosted through their Fontsource npm packages; OFL notices copied to `docs/MANROPE_LICENSE.txt` and `docs/TAJAWAL_LICENSE.txt`. Font files are included by Vite, with no runtime font CDN.
- `public/dishes/plates/*.png` are the eight overhead cutouts supplied by the user, including chicken with potatoes, molokhia with rice, and rice with vermicelli. The app uses the photographs and applies CSS drop shadows to their alpha silhouettes.
- The eight Egyptian meal profiles use ingredient records from [USDA FoodData Central, SR Legacy](https://fdc.nal.usda.gov/download-datasets/). Each FDC identifier, English record name and per-100 g value appears in `src/shared/food-reference.json`. Portions are project-specific recipe estimates.
- Legacy recipe reference material in `seed/catalog.json` is retained for compatibility with the earlier recipe API.

## Recipe references

| Variant | Source checked |
|---|---|
| Shakshuka | https://www.themediterraneandish.com/shakshuka-recipe/ |
| Cooked-bean ful | https://www.saveur.com/article/Recipes/Classic-Stewed-Fava-Beans/ |
| Koshari | https://www.themediterraneandish.com/egyptian-koshari-recipe/ |
| Fava taameya | https://saia-gi.org/recipes-gut-masala/browse-recipes/taameya-egyptian-falafel/ |
| Lentil soup | https://www.egypttoday.com/Article/6/62495/How-to-make-Egyptian-golden-Lentil-Soup |
| Molokhia | https://amiraspantry.com/mulukhia-aka-jews-mallow/ |
| Vegetable potato tray | https://alfhana.wordpress.com/2010/10/20/egyptian-potato-casserole/ |
| Rice with vermicelli | https://www.thekitchn.com/finding-home-in-a-bowl-of-vermicelli-rice-23411715 |

## World atlas

The USDA [FoodData Central downloads](https://fdc.nal.usda.gov/download-datasets/) provide the FNDDS survey and SR Legacy records. The FNDDS Ingredient Nutrient Values workbook supplies the ingredient-code references. The Persian, Indian, American and other Bonyan recipes in `seed/world-recipes.json` use the same published per-100 g reference data.

The first three locally bundled world plates are AI-generated editorial illustrations. All share a square frame, a complete warm ivory stoneware plate, a straight-down overhead view and a transparent background. The exact generation request is saved alongside each image in its `.webp.json` file. The food subjects used were:

- `public/dishes/world/burger.webp` — A toasted American cheeseburger, cheddar, one ground beef patty, onion and tomato, bun slightly offset to show the filling.
- `public/dishes/world/mujadara.webp` — Levantine mujadara, rice mixed with brown lentils topped with golden caramelized sliced onions.
- `public/dishes/world/taco.webp` — Two small open Mexican corn tacos with black beans, fresh tomato, cilantro and a lime wedge.

Thirty additional generated cutouts in `public/dishes/world` depict 25 more kitchen recipes and five FoodData Central dishes. The atlas maps each image to its own dish. Nutrient calculations come from the ingredient weights and food records.

The supplied Glyph Portal component retains its source and MIT attribution in `src/client/components/ui/glyph-portal.tsx`. The RTL nutrition workspace uses the supplied Fernly dashboard grid and cards with Bonyan colours and diary data.

# Asset and source provenance

- Foundation code: motalim-ai/free-web-telegram-pwa, MIT; retained `LICENSE`, upstream commit recorded in README.
- `public/brand/`: user-supplied Bonyan Chef brand kit, copied from the workspace. Newly drawn SVG art is project-specific according to its README; the outlined wordmark derives from DejaVu Sans Bold. License: `docs/BRAND_FONT_LICENSE.txt`. No original reference-board raster is shipped as application UI.
- Manrope and Tajawal: self-hosted through their Fontsource npm packages; OFL notices copied to `docs/MANROPE_LICENSE.txt` and `docs/TAJAWAL_LICENSE.txt`. Font files are included by Vite, with no runtime font CDN.
- `src/client/scene/KitchenScene.tsx`: original procedural geometry/materials for this application. No downloaded GLB, food photo or remote environment map.
- `public/dishes/*.png`: exports of this application's procedural WebGL scenes from local browser acceptance tests. They are illustrative previews, not food photographs. Session exports use the actual selected recipe/toppings.
- Supplied ingredient art is reused for related ingredient families; text labels identify the exact food/form.
- Recipe references are recorded per recipe in `seed/catalog.json` and linked in the recipe review screen. Instructions are original adaptations, not copied recipe text. The chosen quantities/variants are application recipes, not claims of a unique authentic version. No nutrition or price data is supplied.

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

# Egyptian dish orbit carousel

The Egyptian collection is available at `/meals`, and the same component presents pantry recommendations. It reads the eight published recipes from the catalog and preserves recommendation ranking and quantity checks. Reviewing a dish opens `/recipes/:id`.

## Project structure

React, TypeScript and Tailwind CSS v4 were already configured. `components.json` now describes the shadcn-compatible layout. TypeScript and Vite resolve `@/` to `src/client/`.

- Reusable UI: `src/client/components/ui/`
- Carousel: `src/client/components/ui/dish-orbit-carousel.tsx`
- Component styles: `src/client/components/ui/dish-orbit-carousel.css`
- Global Tailwind/theme styles: `src/client/styles.css`
- Brand styles: `src/client/brand.css`
- Class utility: `src/client/lib/utils.ts`
- Catalog adapter/page: `src/client/components/egyptian-meals.tsx`
- Live demo: `src/client/components/ui/demo.tsx`

The requested components/ui convention lives under the actual client source root. A second repository-root folder would split component discovery and break the configured alias. The new folder separates reusable UI from domain adapters and provides the configured shadcn destination.

Dependencies gsap, lucide-react, clsx and tailwind-merge are installed and locked. Run `npm ci` in this app directory to reproduce the setup, then `npm run dev`. No framework migration is needed. GSAP loads with the meals module rather than the initial pantry screen.

## Data and behavior

`DishOrbitCarousel` accepts dishes, height, backdrop, loop, scrollDriven, fontSrc, className and action/change callbacks. Required dish fields are title, subtitle, image, chef, description and accent. Supply stable id values for filtering/reordering. Ingredients, duration, image fallback/credit, real ratings, saved state and feedback are optional.

The component needs no additional provider. The Egyptian adapter and live demo use the existing useApp provider and router. Saved recipes and feedback persist in the existing device store. No fake reviews or popularity counts are supplied. The primary action opens recipe review. The optional video action appears only when onPlay exists.

The supplied orbital transition, opposing title wipes, pastel arc, info fade and thumbnail navigation are adapted to Arabic and the existing cream/herb palette. Tajawal and Manrope remain the host fonts; fontSrc is optional. Inline base64 example food/font assets are replaced by local project assets. Icons use Lucide.

Desktop /meals enables a finite pinned scroll sequence so visitors can continue to the footer. Buttons wrap when loop is true. Embedded recommendations and mobile use ordinary page scrolling. Arrow keys follow RTL, Home/End select first/last, and horizontal plate swipes change selection. Narrow layouts stack content. Reduced-motion mode skips orbital animation and scroll pinning. Hidden panels are inert and active-dish changes are announced.

## Images

All eight meals now use the user's transparent top-view PNGs in `public/dishes/plates/`: koshari, ful, lentil-soup, molokhia, potato-tray, taameya, vermicelli-rice and shakshuka. The carousel, thumbnails and saved recipe cards use the matching image. Original pixels and alpha are preserved; CSS adds a soft drop shadow following the plate silhouette, without a circular border or background. Existing procedural renders remain load-error fallbacks and cooking/export assets. Each new PNG carries embedded origin metadata and is included by the offline manifest.

Previously bundled stock photos are retained as unused source assets with their original credits:

- Koshari: [Hamed Taha](https://unsplash.com/photos/oUMvXtQ_wps), public/dishes/photos/koshari.jpg.
- Shakshuka: [Toa Heftiba](https://unsplash.com/photos/gWkvURhoMlA), public/dishes/photos/shakshuka.jpg.

These were sourced as free photos under the [Unsplash license](https://unsplash.com/license). They are no longer displayed in the meals collection.

## Verification

2026-11-07 image replacement: TypeScript, lint and production build passed. Both carousel browser tests and the existing visual journey passed (3 tests). Desktop and 360px mobile screenshots were inspected; all eight PNGs have transparent corners and embedded provenance.

TypeScript, lint, production build and 17 unit tests passed. Four browser tests passed: two new carousel tests plus existing hero and visual journeys. Coverage includes real images, keyboard/swipe navigation, ingredients, persistence, feedback, recipe review, desktop scroll exit and responsive layouts. Screenshots are in .impeccable/review/.

The final production offline test also passed: prepare the pack, disconnect, reload, navigate recommendations, cook and export a PNG. Both final carousel tests and the existing visual test passed again after numeric-direction and container-width pinning fixes. The fresh finish reviewer scored both material fixes resolved (SHIP). No deployment or remote data changes were performed.

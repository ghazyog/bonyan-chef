---
name: Bonyan Nutrition
description: An Arabic food diary, atlas and recipe kitchen for recording meals by edible portion.
colors:
  brand-herb: "#234b3c"
  brand-terracotta: "#c65b3d"
  brand-cream: "#fff6e8"
  saffron: "#e9b949"
  herb: "#244c3d"
  terra: "#93422b"
  terra-hover: "#763520"
  on-action: "#ffffff"
  cream: "#fcf6e9"
  desk: "#f6f1e4"
  panel: "#fffcf5"
  line: "#dcd9ca"
  surface: "#fffaf1"
  ink: "#21392f"
  sub: "#536358"
  stroke: "#dcd6c4"
  field: "#fffdf8"
  field-border: "#aaa997"
  focus: "#ae711f"
  active-nav: "#e8eddf"
  segment-track: "#eceadd"
  balance-text: "#fff9ed"
  protein: "#587d59"
  carbs: "#ba842a"
  fat: "#b65f42"
  balance-protein: "#b8d69d"
  balance-carbs: "#efc86b"
  balance-fat: "#eea382"
  feature: "#edddbb"
  detail: "#efe4cd"
  tile-oat: "#f1e8d7"
  tile-sage: "#e9eadb"
  tile-clay: "#f2e2d7"
typography:
  display:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 4vw, 3.35rem)"
    fontWeight: 700
    lineHeight: 1.2
  headline:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 2.3vw, 2rem)"
    fontWeight: 700
    lineHeight: 1.35
  title:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.55
  label:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.55
  energy:
    fontFamily: "Manrope, Tajawal, sans-serif"
    fontSize: "clamp(3rem, 5.6vw, 4.8rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  portion-energy:
    fontFamily: "Manrope, sans-serif"
    fontSize: "2.85rem"
    fontWeight: 700
    lineHeight: 1.2
  atlas-count:
    fontFamily: "Manrope, Tajawal, sans-serif"
    fontSize: "clamp(1.6rem, 3vw, 2.65rem)"
    fontWeight: 700
rounded:
  segment-option: "7px"
  nav: "8px"
  field: "9px"
  action: "10px"
  date: "12px"
  tile: "16px"
  panel: "20px"
  portal-action: "100px"
spacing:
  label-gap: "5px"
  inline: "8px"
  macro: "12px"
  tablet: "14px"
  fields: "15px"
  tile: "18px"
  spread: "20px"
  panel: "24px"
components:
  button-primary:
    backgroundColor: "{colors.terra}"
    textColor: "{colors.on-action}"
    rounded: "{rounded.action}"
    padding: "10px 17px"
  button-primary-hover:
    backgroundColor: "{colors.terra-hover}"
  button-text:
    textColor: "{colors.herb}"
    padding: "2px 0"
  button-icon:
    textColor: "{colors.herb}"
    rounded: "{rounded.field}"
    size: "42px"
  quantity-field:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "10px 12px"
  navigation:
    textColor: "{colors.sub}"
    rounded: "{rounded.nav}"
    padding: "10px 16px"
  navigation-current:
    backgroundColor: "{colors.active-nav}"
    textColor: "{colors.herb}"
  navigation-current-sidebar:
    backgroundColor: "{colors.herb}"
    textColor: "{colors.surface}"
    rounded: "{rounded.nav}"
    padding: "11px 14px"
  portal-diary-link:
    backgroundColor: "{colors.herb}"
    textColor: "#fff9eb"
    rounded: "{rounded.portal-action}"
    padding: "10px 22px"
  workspace-panel:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.panel}"
    padding: "clamp(16px, 2.4vw, 30px)"
  segmented-control:
    backgroundColor: "{colors.segment-track}"
    rounded: "{rounded.field}"
    padding: "3px"
  segment-selected:
    backgroundColor: "{colors.herb}"
    textColor: "{colors.on-action}"
    rounded: "{rounded.segment-option}"
    padding: "6px 12px"
  date-control:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.date}"
    padding: "3px"
  daily-balance:
    backgroundColor: "{colors.herb}"
    textColor: "{colors.balance-text}"
    rounded: "{rounded.panel}"
    padding: "24px 28px"
  meal-tile:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tile}"
  portion-estimate-compact:
    textColor: "{colors.ink}"
    padding: "12px 0 10px"
---

# Design System: Bonyan Nutrition

## Overview

**Creative North Star: "The Egyptian food diary"**

The welcome screen opens on BONYAN lettering filled with Egyptian food photography. Members can open their dated diary immediately or scroll into the dish carousel. In the diary, the recorded calorie total sits beside a familiar plate that opens its portion editor.

The food atlas and recipe kitchen share the diary’s cream workspace. Herb green marks the selected desktop destination and the leading statistic. Fine rules align bilingual food names, edible weights and nutrients, with terracotta actions for composing a recipe or recording a portion.

**Key Characteristics:**

- Arabic RTL reading order with visible units and isolated numeric runs.
- Eight supplied overhead cutouts with shadows that follow the plate silhouette.
- A right-hand desktop navigation rail and a horizontally scrollable phone navigation row.
- Dated intake and targets, with estimates placed beside the portion controls.
- Protein, carbohydrates and fat in a consistent order across the diary and directory.

## Colors

### Primary

- **Diary herb green** (#244c3d) fills the daily balance and selected segments. Links and line icons use the same green on cream.
- **Bonyan mark green** (#234b3c) belongs to the supplied identity artwork. Keep the original green and terracotta paths in the mark.

### Secondary

- **Action terracotta** (#93422b) gives the main record and save actions white lettering. Its darker clay hover keeps the label legible.
- **Bonyan mark terracotta** (#c65b3d) colors the steam in the identity artwork.

### Tertiary

- **Protein green, carbohydrate ochre and fat clay** (#587d59, #ba842a, #b65f42) identify nutrients on paper. Each has a lighter companion for the dark balance panel.
- **Ochre focus** (#ae711f) identifies keyboard focus on diary controls. **Bonyan saffron** (#e9b949) remains the text-selection color.

### Neutral

- **Diary cream** (#fcf6e9) grounds the welcome. The workspace uses the slightly darker desk color behind light panels, with fine lines separating filters, ingredients and search results.
- **Green-black ink** (#21392f) carries headings and values. Secondary ink carries units, dates and descriptions. Soft rules divide rows, and form edges are stronger than panel borders.
- **Featured plate background** (#edddbb) frames the diary photograph. Use the paler sand on the portion header and alternate oat, sage and blush across library image wells.

**The Macro Label Rule.** Pair each nutrient color with its Arabic name and its value in grams.

## Typography

**Display Font:** Tajawal (with system-ui, sans-serif)
**Body Font:** Tajawal (with system-ui, sans-serif)
**Numeric figures** use Manrope with Tajawal and sans-serif fallbacks.

Local Arabic faces use weights 400, 500 and 700. Manrope provides Latin weights 500 and 700. Apply tabular figures to isolated numbers and left-to-right quantity fields. The joined Arabic letters keep their natural spacing. The BONYAN aperture uses a separate 900-weight Arial Black/Arial stack. It reads left to right, with the surrounding Arabic copy right to left.

### Hierarchy

- **Display** (Tajawal, 700, 2.1–3.35rem): the page heading. Diary and directory headings reduce to 2rem at 700px and 1.85rem at 450px.
- **Headline** (Tajawal, 700, 1.5–2rem): section headings. The balance, journal and weekly chart use 1.55rem. The feature dish can use up to 2.5rem.
- **Title** (Tajawal, 700, 1.35rem): directory dish names wrap as needed and reduce to 1.15rem on phones.
- **Body** (Tajawal, 500, 16px): interface copy has 1.55 line height. Descriptive paragraphs have 1.75 line height.
- **Label** (Tajawal, 700, 16px): the field name and unit stay together.
- **Energy** (Manrope, 700, 3–4.8rem): the largest numeric scale belongs to the recorded daily total.
- **Portion energy** (Manrope, 700, 2.85rem): the estimated total reduces to 2rem inside the compact phone estimate.

## Layout

At 1100px and wider, the workspace places a 185px navigation rail on the right. The rail’s contents stick to the top. Main content and footer are centered in the remaining column, capped at 1180px with at least 27px on either side. Below 1100px the navigation moves above the workspace. At 700px and below the brand sits above a scrollable row, and the main content has 14px gutters.

The diary places the balance to the right of the featured plate (1.05fr to 1fr). The journal and seven-day chart follow in a wider and narrower column (1.55fr to 1fr). At 700px and below, the reading order is balance, plate, journal, chart.

The directory has three columns on desktop and two at 700px and below. A tile at most 230px wide gives each macro its own row. The label and dot sit at the start, with the value and unit together at the opposite edge. This rule follows the tile width. The balance and portion estimate retain three macro columns on phones.

The portion screen pairs the edible quantity form on the right with live nutrition facts on the left. At 700px and below, the calorie and macro estimate moves into the form between the quantity presets and meal type. A separate panel below holds additional nutrients. The image and Arabic copy remain side by side in the portion header. Goal and manual-entry forms use a centered column of up to 700px.

## Elevation & Depth

Paper panels, low-contrast borders and horizontal rules separate the diary. The food photographs supply the depth. The optional plate viewer uses a broader shadow on the active plate and a smaller one on its thumbnails.

- **Overhead plate** (`drop-shadow(0 9px 7px #352b1a30)`): use on directory, feature and portion photographs.

**The Plate Shadow Rule.** Apply the shadow to the transparent photograph so it follows the original plate silhouette.

## Shapes

Large diary and portion panels use a 20px corner. Directory cards clip their tinted image well to a 16px corner. Actions, fields and segmented choices use smaller corners (10px, 9px and 7px). The 8px nutrient dots remain circular. The bounds of each plate come from its own photographed edge and transparent background.

## Components

### Actions and fields

- **Primary** record and save buttons use terracotta, bold white Arabic labels, a 10px corner and a minimum height of 44px. Links such as “عرض الحصة” open a portion. The feature link uses a dark clay tone.
- **Secondary** navigation and manual-entry actions use herb text, often with a line icon. Independent bookmark buttons expose their pressed state and fill the bookmark when saved.
- **Focus** on buttons, links and fields is visible as a 3px ochre outline with a 3px offset. Native quantity, search, date and select controls retain keyboard access. Typed quantities use left-to-right digits.
- **Selected** modes and portion presets use white text on herb. Mode buttons share a pale segmented track. Presets have individual borders and wrap when space runs out.

### Header and date

Use the supplied Bonyan mark beside بنيان with Nutrition underneath. Seven icon-and-text links connect الرئيسية, يومي, أطلس الطعام, مطبخي, الوجبات, المحفوظات and أهدافي. The active sidebar link uses cream lettering on solid herb. Horizontal navigation uses a pale green selection. At 450px and below the workspace icons sit above their labels. The welcome has a horizontal desktop header and a brand-only header at 700px and below. The earlier-day arrow sits to the right of the date picker.

### Welcome and dish orbit

Center the Arabic title above the BONYAN glyphs. The letters clip a single overhead composition assembled from the supplied plates. Place the short Arabic description and green diary link below the word, with the discovery link at the foot of the viewport. Scrolling enlarges the B and reveals the Egyptian dish orbit on a herb field. With reduced motion the orbit follows the word in normal document flow. The orbit header links to the atlas, and each selected dish offers portion details and a bookmark.

### Food atlas

Under the heading, three numeric tiles count dishes, ingredient records and named cuisines. The dish count occupies the dark herb tile on the right. In the initial dishes view, the burger, mujadara and taco cards link to editable recipes. Each carries an overhead photograph, cuisine, Arabic dish name and calories per serving. On phones all three cards stay in one row, with each photograph above its text.

The results panel starts with the dishes/ingredients switch and inline Arabic or English search. Dishes have labeled cuisine, diet, budget and sort controls. On phones the filters occupy two columns. The result count and a per-100 g key precede the ruled list. Opening a row shows its reference, portion weight, recalculated nutrients and record action. Complete recipes also link to the kitchen.

### Recipe kitchen

Give ingredients the wider right column and the portion calculation the left column, using a 1.35fr / 0.8fr grid with an 18px gap. At 700px and below the portions panel follows the ingredients. Keep the search icon inside the field and the addable matches immediately below. Each chosen ingredient has its own gram input and remove action.

A 4px herb top rule identifies the portion panel. It shows whole-recipe energy, final cooked weight, the weight eaten and the resulting nutrient table. The meal selector and terracotta diary action follow. The optional photo or name estimate opens above both panels for ingredient review.

### Daily balance and goals

Show recorded calories first, then protein, carbohydrates and fat. A dated goal adds the chosen target, the remaining or excess amount and three slim macro progress bars. An unset goal leaves the recorded figures visible and presents the link to set targets. The goal form prints its effective date and gives each of the four targets a labeled field with its unit.

### Meal journal and week

Group entries by meal type. Each row shows food identity, edible grams, protein, calories and an edit action. The empty state offers the first meal and a manual food entry. The weekly chart has seven selectable days, a calories/protein switch and a count of logged days. An em dash and an empty plot position identify an unlogged day.

### Meal directory and saved meals

Each tile opens a portion and has a separately operable bookmark at its upper right. Show the Arabic dish name, reference energy, serving weight and the three macro values. The eight supplied cutouts depict shakshuka, ful medames, koshari, taameya, lentil soup, molokhia with rice and chicken, chicken with potatoes, and rice with vermicelli. Center the overhead photograph on the tinted background. A single photo may serve as the larger diary feature and a small journal thumbnail.

Search matches dishes and ingredients. The sort control offers directory order, higher protein and lower calories. The grid is the initial view. The optional two-dimensional plate viewer keeps the same food, saving and portion actions and supports reduced motion.

### Portion and manual entry

Put the dish name, description, reference weight and bookmark beside the portion photograph. The weight editor offers grams or servings, including 100 g, half, one, one and a half, and two servings. Changing the amount updates calories and macros immediately. Show fiber, total sugar, saturated fat and sodium in separate ruled rows. The disclosure lists reference ingredients, their edible weights and the linked source. The record action shows the selected diary date alongside it.

Manual food entry groups label values with their reference weight and the amount eaten. Show the scaled preview before saving. Unknown secondary label values appear as غير متاح in the nutrient table.

## Do's and Don'ts

### Do

- Do keep the selected date visible when setting targets or recording a portion.
- Do show the reference serving weight beside its energy and identify portion values as estimates.
- Do let Arabic dish names wrap and give each nutrient a full row when a directory tile is narrow.
- Do keep a day without entries visibly unlogged in the weekly chart.
- Do label atlas list values per 100 g and pictured recipe values per serving.

### Don't

- Don't crop individual directory or orbit plates to a circle. Keep the photographed rim and its shadow intact.
- Don't fill a missing label value with zero or draw a goal bar before a member sets a target.

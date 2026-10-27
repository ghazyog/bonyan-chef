---
name: Bonyan Chef
description: A warm Egyptian kitchen for choosing ingredients and preparing a meal together.
colors:
  herb: "#234b3c"
  herb-hover: "#193a2e"
  terracotta: "#c65b3d"
  action: "#a63f29"
  action-hover: "#8c321f"
  text-hover: "#9a3d29"
  saffron: "#e9b949"
  cream: "#fff6e8"
  paper: "#fffaf2"
  field: "#fffdf7"
  ink: "#232925"
  muted: "#596459"
  line: "#d7d6bd"
  field-border: "#8a9987"
  chip-border: "#65796d"
  panel: "#eceedd"
  selected: "#e9eddd"
  tray-action: "#e4e8d6"
  scene: "#efe4cd"
  ready: "#e4eddf"
  check: "#f7e7b7"
  check-ink: "#59420f"
  missing: "#f5dfd6"
  missing-ink: "#85351f"
  notice: "#f6e3bc"
typography:
  display:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "clamp(32px, 4.3vw, 56px)"
    fontWeight: 700
    lineHeight: 1.2
  headline:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.35
  title:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.5
  supporting:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
  latin:
    fontFamily: "Manrope, sans-serif"
    fontSize: "14px"
  time:
    fontFamily: "Manrope, sans-serif"
    fontSize: "48px"
    fontWeight: 700
rounded:
  field: "12px"
  tray: "18px"
  card: "24px"
  toolbar: "30px"
  entry: "40px"
  pill: "999px"
spacing:
  label-gap: "6px"
  compact: "8px"
  control-gap: "12px"
  grid-gap: "16px"
  group: "20px"
  card: "24px"
  panel: "28px"
  section: "32px"
  columns: "40px"
  page: "48px"
components:
  button-primary:
    backgroundColor: "{colors.herb}"
    textColor: "{colors.cream}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.herb-hover}"
  button-accent:
    backgroundColor: "{colors.action}"
    textColor: "{colors.cream}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  button-accent-hover:
    backgroundColor: "{colors.action-hover}"
  input:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "10px 12px"
  navigation:
    textColor: "{colors.herb}"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.herb}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  chip-selected:
    backgroundColor: "{colors.herb}"
    textColor: "{colors.cream}"
  status-ready:
    backgroundColor: "{colors.ready}"
    textColor: "{colors.herb}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  status-check:
    backgroundColor: "{colors.check}"
    textColor: "{colors.check-ink}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  status-missing:
    backgroundColor: "{colors.missing}"
    textColor: "{colors.missing-ink}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  ingredient-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px 8px 18px"
  ingredient-card-selected:
    backgroundColor: "{colors.selected}"
  recipe-card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.card}"
  step-panel:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.card}"
    padding: "28px"
---

# Design System: Bonyan Chef

## Overview

**Creative North Star: "The warm Egyptian kitchen"**

The supplied Bonyan Chef identity is the authority: a cream kitchen, herb green lettering, terracotta ingredient art, the supplied outlined logo, and generous rounded surfaces. Tajawal gives the Arabic interface its voice; Manrope supports English ingredient names and numerical emphasis. The atmosphere is welcoming and practical, with quiet dividers and clear actions.

Ingredient illustrations make the pantry approachable. The cooking experience uses actual stateful Three.js geometry, and its dish covers are original procedural PNG exports. Keep the identity assets and the simulation distinct in purpose. This document records the implemented local review build; PRODUCT.md and the kitchen surface contract retain product and screen-sequence authority.

**Key Characteristics:**

- Cream canvas, herb actions, terracotta food accents.
- Arabic RTL with local Tajawal and Manrope fonts.
- Supplied SVG identity and ingredient art, with rounded cards and pill actions.
- Flat tonal panels around a stateful cooking scene.
- Visible availability, preview and timing explanations.

## Colors

Warm cream and paper surfaces carry deep herb typography, earthy illustration colors and restrained semantic status tints. Frontmatter values are normative; the descriptive names below explain their roles.

### Primary

- **Herb** anchors headings, links, selected filters, primary actions, progress and keyboard focus. Its deeper hover tone signals action.

### Secondary

- **Terracotta** belongs to the supplied food art and identity. **Action** is its darker text and action companion, used for the highlighted pantry headline and caret; the kit also defines an accent button variant.

### Tertiary

- **Saffron** marks saved recipe controls and text selection.
- **Ready**, **Check**, and **Missing** pair pale green, yellow and clay surfaces with their corresponding dark text. Status always has a written label.
- **Notice** backs unresolved ingredient and offline/error messages.

### Neutral

- **Cream** is the page canvas; **Paper** is the ingredient and recipe card surface; **Field** is the form-control surface.
- **Ink** is body text. **Muted** is supporting copy, English names, metadata and fully opaque placeholders.
- **Line** separates sections and bounds cards. **Field Border** and **Chip Border** provide stronger control edges.
- **Panel** groups pantry totals, instructions and cooking steps. **Selected** indicates a chosen ingredient. **Tray Action** grounds the Add action. **Scene** is the WebGL scene background and its CSS fallback.

**The Status Has Words Rule.** Color supports availability; it never replaces the explicit ready, quantity-check, missing or preview label.

## Typography

**Display and body font:** Tajawal, with system-ui and sans-serif fallbacks for Arabic. **Latin and numeric font:** Manrope, with sans-serif fallback. Local Fontsource imports supply Tajawal Arabic weights 400, 500 and 700, and Manrope Latin weights 500 and 700. No remote font request is required.

The Arabic hierarchy is broad and readable, with bold green headings, comfortable paragraph leading and compact metadata. English aliases stay secondary. The app shell uses a base line-height of 1.5; paragraphs increase it to the body value in frontmatter. Body size follows the browser's normal 16px base rather than an explicit root size.

- **Display:** page headings use the fluid display role. The mobile pantry headline is explicitly 42px, mobile cooking headings 34px, and owner headings 36px.
- **Headline:** section headings use the headline role, reducing to 24px at the mobile breakpoint.
- **Title:** card headings and prominent step instructions use 19px; instructions retain paragraph leading.
- **Body:** normal descriptive copy uses the body role. Pantry introduction copy is 20px on desktop and 18px on mobile.
- **Label and supporting:** preference labels and status text use 14px; ingredient aliases use 12px and ingredient names use 18px, reducing to 16px on mobile.
- **Time:** the review duration uses the large Manrope time role. Step counters also use Manrope.

**The Local Pairing Rule.** Preserve Tajawal for Arabic and Manrope for English labels and numerical emphasis; new surfaces inherit the same pairing.

## Layout

The document is Arabic RTL. Main content is centered within a 1240px maximum width, including 24px side padding; desktop vertical padding is 48px above and 80px below. The header uses the same centered alignment, a minimum height of 104px, a 190px logo and 44px navigation targets. Section spacing is mostly 24–48px, with compact gaps for related fields.

Desktop pantry introduction uses a 1.4:1 grid with a 56px gap. The pantry body pairs a flexible ingredient area with a 330px sidebar and a 40px gap. Ingredient choices form four columns. Recipe cards form two columns with a 32px gap. Review content uses a 1.3:1 split and a 48px gap. Owner pages use a 220px navigation column, 40px gap, and forms no wider than 600px.

At 1000px and below, ingredient choices become three columns, the pantry sidebar narrows to 300px, and entry text and its action stack. The cooking step column narrows from 320px to 280px and scene height from 460px to 400px.

At 700px and below, main padding is 32px 18px 48px. Header navigation occupies a second row, the logo is 166px wide, and the pantry, recipes, review, cooking and owner layouts become single columns. Ingredients retain three columns with 10px gaps. The scene becomes 320px tall; its ingredient tray scrolls horizontally below it and precedes the instruction panel. Desktop cooking places the scene on the left and steps on the right using an LTR grid with RTL children. Recipe covers are 240px tall at every width: the final stylesheet declaration overrides the earlier mobile cover-height rule.

Panels use 28px padding by default, generally 24px on mobile; review instructions use 32px desktop padding. Keep flexible columns shrinkable and the tray within its parent. The reviewed 360px layout is the narrow-screen reference. Telegram safe-area variables pad the app edges; the footer includes both browser and Telegram bottom insets.

## Elevation & Depth

The implemented screens primarily use flat color layers, thin borders and spacing. Ingredient cards, recipe cards and sage panels have no ambient shadow. Food depth comes from the actual 3D scene. The supplied generic card primitive retains an ambient shadow token, but current page cards do not apply that primitive.

- **Brand card shadow:** `0 12px 32px #234b3c12`, reserved for the supplied generic card style.
- **Focus separation:** `0 0 0 3px var(--bc-cream)` accompanies a 3px herb outline with a 3px offset in the final cascade.

**The Quiet Surface Rule.** Keep existing pantry, recipe and instruction surfaces flat; retain depth in the dish geometry and the visible keyboard focus treatment.

## Shapes

The supplied brand radius is 24px. Ingredient cards, recipe cards, major panels and scene clipping use it consistently. Field and notice corners are smaller; tray tiles use the intermediate tray radius. Primary buttons, filter chips and status badges are full pills. Toolbar actions use their own rounded outline shape. Saved controls and ingredient selection markers are circular.

The desktop pantry art is an arched still life with `50% 50% 24px 24px` corners; mobile uses the ordinary card shape. Keep the supplied SVG marks, ingredient silhouettes and kitchen tile pattern unchanged. Standard inline interface icons are 21px, based on 24-unit SVG viewboxes with rounded 1.8-unit strokes; the mobile header uses 17px icons.

## Components

### Buttons

Confident pills with herb fill, cream text and weight 700. Primary actions have a 48px minimum height and 12px by 24px padding; the pantry entry action uses 12px by 20px. Hover deepens the fill and press moves down 1px. Transform and background transitions are 160ms with the default CSS easing. The supplied accent variant uses the Action colors; the current main workflows use herb primary actions. Disabled primary buttons have 0.5 opacity and a not-allowed cursor; other disabled buttons use 0.55. Ordinary text and toolbar actions have a 44px minimum height, 8px by 12px padding, and the Text Hover color on hover. Preserve the common focus treatment.

### Chips and status badges

Equipment and filter chips are outlined pills with a 44px minimum target, 14px text and the final 6px by 12px padding. Pressed chips use herb and cream. Hover changes chip text to Text Hover through the shared button rule. Status badges are noninteractive, have 14px text and 6px by 12px padding; use the actual status words alongside their green, yellow or clay tint.

### Cards / Containers

Ingredient choices are Paper cards with a thin Line border, centered supplied SVG art, a bold Arabic name, smaller English alias and circular plus/check marker. Default minimum height is 170px; selected choices use a 2px herb border and Selected fill. Mobile minimum height is 144px. Desktop art fits 90px by 86px, mobile art 70px square.

Recipe cards clip original procedural dish PNG covers with `object-fit: cover`. Their information area uses 28px padding, reducing to 24px on mobile. A circular bookmark control sits over the cover, using saffron when saved. Include a title, English name, written availability badge, timing/match metadata, explanation and review action. Cards themselves have no hover lift; their controls carry interaction states.

### Inputs / Fields

Native text inputs, selects and textareas use Field fill, Ink text, a 1px Field Border, the field radius, 44px minimum height and 10px by 12px padding. Placeholders are Muted at opacity 1. Labels sit 6px above their fields. The main pantry entry wraps a borderless input and primary action in a shared pill; ingredient search uses an underline. Owner controls inherit the interface font, including catalog textareas. The kit's unused generic input class has different dimensions; follow the actual native field styling for current screens. No custom invalid-field visual state is implemented; errors are explained in written notices.

### Navigation

Herb text links use a transparent 2px lower border at rest; the current route receives a herb border and weight 700. Hover underlines the link with a 5px text-underline offset. Mobile retains visible text navigation in a full-width second row. The owner sidebar uses a Ready-tinted rounded current item and becomes a wrapping horizontal group on mobile.

### Cooking scene, tray and step panel

The clipped scene contains real geometry. An inset pill with a dashed Field Border labels the drop target; the initial empty pan is valid before ingredients are added. Each 106px-wide tray tile combines supplied ingredient art with a full-width keyboard-accessible Add action. Added tiles fade to 0.55 opacity and their actions disable. The step panel uses the Panel fill, card radius, explicit step counter, instructions, full-width primary action and a separate statement of actual recipe duration.

The normal simulated transition lasts 850ms, reduced to 100ms under reduced motion; CSS animations and transitions are removed and scene ingredient movement is suppressed in that mode. The result exposes rotate/reset, export and save actions. Procedural covers and exports must depict the corresponding dish, including the filled soup surfaces and visible separate potato slices. Keep missing-ingredient preview visibly labelled and preserve the usable text fallback when WebGL is unavailable.

## Do's and Don'ts

### Do:

- **Do** preserve the supplied cream, herb and terracotta identity, outlined logo, SVG ingredient art and 24px card language.
- **Do** keep Arabic RTL, local font pairing, visible keyboard focus and keyboard Add alternatives.
- **Do** use written status and quantity explanations alongside semantic colors.
- **Do** keep procedural dish covers consistent with the actual cooking geometry and exports.
- **Do** preserve the 360px layout, scrolling ingredient tray and reduced-motion behavior.

### Don't:

- **Don't** substitute generated visual comps or decorative ingredient art for the stateful cooking scene.
- **Don't** imply that a preview changes pantry availability or that simulation timing measures cooking doneness.
- **Don't** replace the supplied identity, fonts or rounded shapes with a new visual system.
- **Don't** dim placeholders with opacity or add ambient shadows to the currently flat page cards.

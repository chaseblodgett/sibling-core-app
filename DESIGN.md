---
version: 1
name: Caretree-design-system
description: Caretree's own visual identity — a deep warm-charcoal canvas (not cool near-black), a brightened pine green as the single signature accent (reserved for the dominant action, never a background or body text), and a warm clay used sparingly as the one supporting note. A grounded six-hue "garden" palette (sage, clay, dusty blue, gold, plum, bark) tags families/categories without competing with the brand color. Fraunces, a warm serif, carries page-title-tier headings; Inter carries every dense UI surface. Applied via the 60/30/10 proportion rule — 60% neutral charcoal surfaces, 30% stone dividers and warm-white text, 10% pine accent (with clay as a sliver of that 10%).

colors:
  primary: "#4f9c73"
  primary-pressed: "#3f8660"
  primary-tint: "#24352a"
  on-primary: "#0f1a12"
  link-blue: "#6fa8c9"
  link-blue-pressed: "#8fbfdb"
  clay: "#d98a5f"
  clay-deep: "#7a3c22"
  clay-tint: "#3a271d"
  card-tint-sage: "#26332a"
  card-tint-clay: "#3a271d"
  card-tint-dusty-blue: "#22303a"
  card-tint-gold: "#39301a"
  card-tint-plum: "#2f2433"
  card-tint-bark: "#322a1f"
  canvas: "#20251c"
  surface: "#181c15"
  surface-soft: "#262c1f"
  hairline: "#39402f"
  hairline-soft: "#2d331f"
  hairline-strong: "#49523c"
  ink-deep: "#ffffff"
  ink: "#eeeee3"
  charcoal: "#e8e4d5"
  slate: "#a3ab96"
  steel: "#7c8470"
  muted: "#5c6350"
  on-dark: "#ffffff"
  semantic-success: "#6fc488"
  semantic-warning: "#d98a5f"
  semantic-error: "#e0695c"

typography:
  display:
    fontFamily: Fraunces
    fontSize: 64px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: -0.5px
  heading-1:
    fontFamily: Fraunces
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.5px
  heading-2:
    fontFamily: Fraunces
    fontSize: 36px
    fontWeight: 600
    lineHeight: 1.20
    letterSpacing: -0.5px
  heading-3:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.2
  page-title:
    fontFamily: Fraunces
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1.25
  heading-5:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.1px
  heading-6:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: -0.1px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  body-md-medium:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.55
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.50
  body-sm-medium:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.50
  caption:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.40
  caption-bold:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.40
  button-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.30

rounded:
  xs: 4px
  sm: 6px
  md: 10px
  lg: 16px
  xl: 20px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 24px
  xxl: 32px
  xxxl: 40px
  section-sm: 48px
  section: 64px
  section-lg: 96px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "10px 18px"
  button-primary-pressed:
    backgroundColor: "{colors.primary-pressed}"
    textColor: "{colors.on-primary}"
  button-primary-disabled:
    backgroundColor: "{colors.hairline}"
    textColor: "{colors.muted}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "10px 18px"
    border: "1px solid {colors.hairline-strong}"
  button-text:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  button-link:
    backgroundColor: "transparent"
    textColor: "{colors.link-blue}"
    typography: "{typography.body-sm-medium}"
    padding: "0"
  button-destructive:
    backgroundColor: "{colors.semantic-error}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.md}"
    padding: "10px 18px"
  card-base:
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
    border: "1px solid {colors.hairline}"
  card-feature-sage:
    backgroundColor: "{colors.card-tint-sage}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xxl}"
  card-feature-clay:
    backgroundColor: "{colors.card-tint-clay}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xxl}"
  card-feature-dusty-blue:
    backgroundColor: "{colors.card-tint-dusty-blue}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xxl}"
  card-feature-gold:
    backgroundColor: "{colors.card-tint-gold}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xxl}"
  card-feature-plum:
    backgroundColor: "{colors.card-tint-plum}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xxl}"
  card-feature-bark:
    backgroundColor: "{colors.card-tint-bark}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xxl}"
  card-highlight:
    backgroundColor: "{colors.card-tint-gold}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
    border: "1px solid {colors.clay}"
  emergency-card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "{spacing.xxl}"
    maxWidth: 560px
    border: "1px solid {colors.hairline}"
    fieldLabel: "{typography.caption-bold}, sentence case, {colors.slate}"
    fieldValue: "{typography.body-md}"
    footer: "{typography.caption}, {colors.slate}"
  text-input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm} {spacing.md}"
    border: "1px solid {colors.hairline-strong}"
    height: 44px
  text-input-focused:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    border: "2px solid {colors.primary}"
  badge-tag-sage:
    backgroundColor: "{colors.card-tint-sage}"
    textColor: "{colors.charcoal}"
    typography: "{typography.caption-bold}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-tag-clay:
    backgroundColor: "{colors.card-tint-clay}"
    textColor: "{colors.clay-deep}"
    typography: "{typography.caption-bold}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  tooltip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-dark}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
  footer-region:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink} for the column headings and logo wordmark, {colors.slate} for links, the tagline and the copyright line"
    typography: "{typography.body-sm}, 500 weight, for links; regular weight for the tagline and the copyright line; 12px uppercase overline, 600 weight, for each column heading"
    padding: "{spacing.section} top and bottom; the shared Container gutter left and right"
    border: "1px solid {colors.hairline} on top, except directly under Final CTA's hills on /, which are already this same colour"
  marketing-header:
    backgroundColor: transparent
    height: 64px
  marketing-header-scrolled:
    backdropFilter: "blur(16px) saturate(140%)"
    backgroundColor: "rgba(24,28,21,0.72)"
    borderBottom: "1px solid rgba(255,255,255,0.08)"
  hero-backdrop:
    backgroundColor: transparent
    pineGlow: "{colors.primary} at 12% (light) / 13% (dark)"
    clayGlow: "{colors.clay} at 4% (light) / 5% (dark)"
    contourLines: "{colors.hairline-strong} at up to 70% (light) / 50% (dark), md and up"
  vignette-frame:
    backgroundColor: "{colors.surface}"
    titleBarBackgroundColor: "{colors.canvas}"
    titleBarHeight: 48px
    rounded: "{rounded.lg}"
    border: "1px solid {colors.hairline}"
    height: 548px
    heightMd: 608px
    heightMdWide: "568px (from 1000px)"
    heightMobile: 608px
    heightNarrowPhone: "632px (below 390px)"
    bodyPadding: "8px below 360px, 12px below sm, 16px otherwise"
    heightOverride: "optional per-visual `height` prop, replacing the above"
    placeholderOverride: "optional per-visual `placeholder` prop (or `null` for none), replacing the still mockup below"
  hero-vignette:
    sectionGap: "12px below sm, 16px otherwise"
    taskRowMinHeight: 44px
    checkboxTarget: 42px
    avatarSize: 28px
    pauseButton: 36px
    strike: "1px, drawn over {motion.duration-slow}"
    loopLength: 12s
    minVisibleToPlay: 30%
  chat-bubble:
    backgroundColor: "sender's garden colour, background of the pair"
    textColor: "sender's garden colour, text of the pair"
    rounded: "{rounded.lg}, 4px at the corner beside the avatar"
    padding: "8px 12px (12px 16px large)"
    maxWidth: "460px, avatar included (88% below sm; 540px or 88% large)"
    fontSize: "16px (14px below 360px, 18px large)"
    avatarSize: "28px (36px large)"
  caretree-list:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}"
    rounded: "{rounded.lg}"
    shadow: "tier 1"
    rowPadding: "16px 12px (16px from sm, 24px large)"
    titleSize: "14px (16px from md, 18px large)"
    iconTile: "36px (48px large), 10px radius, the feature's garden colour"
  sound-familiar:
    track: "190svh, less the header"
    turnsAfter: "55svh of the 90svh the stage holds"
    minWindowHeight: "39.5rem (32rem from md)"
    large: "from md, in a window at least 46rem tall"
    headingSize: "28px (42px at md, 48px from lg)"
    timings: "chatTimeline in theme/motion.ts"
  tour-visual:
    height: "fills the space ProductTour reserves for it, per width"
    shadow: "tier 2 on the front object"
    textSize: "px only, 13px at the smallest"
    background: "none of its own, it sits on {colors.surface}"
  demo-break:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}, top and bottom"
    padding: "40px vertical (48px from md)"
    layout: "heading and body left-aligned, the shared demo button at the right from md, stacked full-width below that"
  contribution-chart:
    form: "one row per sibling, two measures side by side, each from its own zero baseline; no box, no gridlines, no row rules"
    taskMark: "one per finished task, 12px tall, 34px wide from lg (26px md, 20px sm, 32px on phones), 4px corners, 6px apart (5px from sm to lg)"
    taskColor: "the clay pair's border colour"
    moneyBar: "12px tall, square at the baseline, 4px corners at the end, scaled to the largest amount"
    moneyColor: "the sage pair's border colour"
    baseline: "1px {colors.hairline-strong}, one unbroken line per measure (a 28px tick per measure on phones)"
    rowHeight: "96px (104px from md)"
    value: "{colors.ink}, 600, 28px from lg (22px md, 18px below), tabular, right-aligned"
    detail: "13px {colors.slate} under the marks, on hover, focus or tap, in space it always has"
  tilted-paper:
    rotation: "-2deg"
    theme: "nested ThemeProvider, buildTheme('light'), defined once"
    shadow: "tier 2, from the page's own mode, not the nested theme's"
    precedent: "the print stylesheet's forced-light card"
  emergency-card-spotlight:
    ground: paper
    layout: "card left, heading and paragraph right from md, top-aligned; stacked, text then card, below md"
    visual: "the real EmergencyCard, heading element p, no footer"
    callouts: "Allergies / Current meds / Who to call, upright, 18px, 600, {colors.ink}, each on a 1px leader parallel to the card's text"
    calloutsBelowMd: "12px pills on {colors.surface} with a hairline: beside the card from sm, over its right edge below sm"
    calloutsAT: "aria-hidden; the card is the one labelled figure"
  how-it-works:
    layout: "h2 alone in a 1fr column from md (about a third of the width, top-aligned); the three steps as one list beside it in a 2fr column; heading then list below md"
    gutter: "32px fixed left column, shared by every step, baseline-aligned with the step's own title"
    numeral: "Fraunces, 24px (28px from md), {colors.ink}, decorative, centred in its own fixed-height box so the gap around it is even"
    connector: "1px {colors.hairline} down the gutter, numeral 1 to numeral 3 — one element per step sized to that step's own rendered height (including the space before the next step), so it runs through the gap between steps rather than stopping short of it"
    numeralGap: "~8px, evenly split above and below each digit (4px top, 4px bottom), where the ground colour masks the line"
    stepTitle: "19px Inter, h3"
    stepVisual: "beside the text from lg, below it otherwise; one shared left edge and width, heights free to differ"
  privacy-trust:
    ground: paper
    layout: "h2 alone, left-aligned, above an open 2x2 grid of four claims from sm; one column below sm"
    cross: "a bottom border on the top row and a right border on the left column, never the outer edges; grid items stretch to their row's full height by default, so the two lines still meet cleanly when a row's claims differ in height"
    claimTitle: "19px Inter, h3, the bold lead from the copy doc, period kept"
    claimBody: "{colors.slate}, text-wrap: pretty, 52ch max; hyphenated words never break"
    belowSm: "a hairline between claims, none above the first"
  faq-accordion:
    ground: page
    layout: "one centred 800px column; heading left-aligned above it; rows divided by full-width hairlines, including above the first and below the last"
    row: "h3 > button filling the row, 56px min height, no side padding; question 18px/600/{colors.ink} left, a chevron from theme/icons.ts right, pulled 6px out of its own glyph inset to meet the hairline's end, that turns 180deg when open"
    hover: "hover-capable devices only; question and chevron to {colors.primary}, cssTransition on color, no background fill"
    panel: "grid-template-rows 0fr to 1fr; visibility hidden while closed, flipping to visible on open and back to hidden only once the collapse finishes"
    answer: "{colors.slate}, 16px, about 65 characters per line; closed rows stay in the DOM"
    jsonLd: "FAQPage, one script tag, built from the same data as the rows"
  final-cta:
    ground: "paper, hairline on top only"
    layout: "centred, the only section that is"
    heading: "40px (64px from md), text-wrap: balance"
    body: "18px, {colors.slate}, 480px max width"
    hills: "sage, gold and clay tints, back to front, then {colors.canvas}; each with a 1px {colors.hairline} edge"
    hillsHeight: "300px (225px below sm)"
    tree: "the logo mark, 128px (96px below sm), on the front hill"
    plantLabel: "13px, 600, {colors.ink} on {colors.canvas}, hairline, 4px corners, rotated 4deg, on a 2px {colors.slate} stake"
  tasks-visual:
    form: "vignette-frame"
    rowTitleSize: "15px (16px from sm)"
  expenses-visual:
    backgroundColor: "{colors.canvas}"
    border: "1px solid {colors.hairline}, none along the torn edge"
    rounded: "{rounded.lg} at the top"
    amountSize: "44px (60px from sm)"
    balancesOverlap: "56px, over blank paper"
  documents-visual:
    folderColor: "{colors.card-tint-dusty-blue}"
    folderRounded: "{rounded.lg}"
    pageColor: "{colors.canvas}"
    pageRounded: "{rounded.xs}"
    pageOverhang: "32px past the folder"
  activity-visual:
    feedLine: "2px, the plum pair's border colour at 40%"
    paperColor: "{colors.canvas}"
    paperRounded: "{rounded.xs}"
    envelopeColor: "{colors.card-tint-plum}"
    pocketHeight: 112px
  scroll-reveal:
    variant: "{motion.fadeRise} via withReducedMotion"
    visibleRatio: "25% (10% for a visual taller than the viewport)"
    replays: false
  lazy-visual:
    mountWithin: 600px
    mountOnFirstTab: true
    placeholder: "quiet still panel, filling the reserved height; empty space for a visual with no panel of its own"
    errorFallback: "shared PreviewBoundary"
  prose-page:
    column: "680px, centred; holds the title block and each section"
    h1: "Fraunces, 36px on phones, 48px from md"
    intro: "18px, {colors.slate}, omitted on /about"
    updated: "{colors.slate}, a <time> element, omitted on a page with no date"
    h2: "Fraunces, 22px"
    body: "16px, {colors.slate}, 1.65 line-height"
    list: "bulleted, 12px apart, each item opening with a 600 {colors.ink} lead"
  story-placeholder:
    border: "1px dashed {colors.slate}"
    backgroundColor: transparent
    textColor: "{colors.slate}"
    rounded: "{rounded.md}"
    padding: 20px
  architecture-diagram:
    layout: "a row up to 960px wide from md, a stack up to 480px below"
    group: "{colors.canvas}, 1px {colors.hairline}, {rounded.lg}, 13px 600 {colors.slate} label"
    box: "1px {colors.hairline}, {rounded.md}, 64px min height; {colors.surface} inside a group, {colors.canvas} on its own"
    label: "14px, 600, {colors.ink}, over a 13px {colors.slate} detail"
    connector: "1px {colors.slate}, 6px solid head"
---

## Overview

Caretree helps siblings coordinate caring for a parent together — a
trust-heavy, practical, daily-use tool, not a general-purpose
productivity app. The visual system is built to say that directly
rather than borrow the default "purple SaaS" look most productivity
tools share: **pine green** ({colors.primary}) is the one signature
accent, reserved for the dominant action on any screen, the same way
a trusted tool earns a single, consistent sign of "this is the action
that matters." A deep warm-charcoal canvas ({colors.surface}) replaces
a cool near-black or a plain gray-on-black, and a warm clay
({colors.clay}) appears only as a supporting note — warnings, one
highlighted card — never as the brand's own color. A six-hue "garden"
palette (sage, clay, dusty blue, gold, plum, bark) tags families and
categories without ever competing with pine for attention.

**Why pine, not purple:** Notion, Linear, and most productivity SaaS
converge on a purple-to-violet signature color. Caretree's own name —
care + tree — points somewhere more grounded: growth, roots, the
calm competence of something that's been tended for a while. Green
also reads as distinct from the sea of purple/blue coordination tools
a sibling may have already tried. In the dark theme, pine is lifted in
lightness ({colors.primary} is brighter than it would be on a light
canvas) so it still reads as the accent rather than disappearing into
the dark background.

**Why the proportions matter:** applying the palette as a strict
60/30/10 split (60% neutral charcoal surfaces, 30% stone dividers and
warm-white text, 10% pine accent, with clay as a sliver of that 10%)
is what keeps pine feeling like a signal instead of wallpaper. The
accent should never be the majority of what's on screen — if a page
feels "too green," that's a sign something other than the primary CTA
is using it.

**Key Characteristics:**
- Deep warm-charcoal canvas ({colors.surface}) and a slightly lighter
  card surface ({colors.canvas}) — not a cool, flat near-black
- **Pine green** ({colors.primary}) is the single signature accent,
  reserved for the dominant CTA, active states, and links-that-are-
  actually-buttons — never body text or large fills
- **Clay** ({colors.clay}) is a supporting note only: warnings, the
  one high-emphasis card (parent key info), never the brand color
- A "garden" tag palette (sage, clay, dusty blue, gold, plum, bark)
  gives families/categories distinct, grounded colors instead of
  bright pastel-candy tints
- Fraunces (warm serif) for page-title-tier headings only; Inter for
  every dense UI surface — two clearly distinct voices, not a single
  typeface doing everything
- 10px-rounded rectangular buttons (not pills), 16px-rounded cards
- A visible focus ring on every interactive element, in pine

## Colors

### Brand & Primary
- **Pine** ({colors.primary}): The signature accent. The dominant CTA
  on every screen, active nav/tab states, focus rings, checked states.
  Never a background fill, never body text.
- **Pine Pressed** ({colors.primary-pressed}): Pressed/hover state.
- **Pine Tint** ({colors.primary-tint}): Dark pine-tinted background
  for hover/selected states behind pine content (e.g. a selected list
  row).
- **Link Blue** ({colors.link-blue}): Inline text links — a muted
  slate-blue, deliberately distinct from pine so a link never reads
  as "the" call to action.
- **Clay** ({colors.clay}): The one supporting accent. Used for
  warning states and the parent "key info" highlight card — sparingly,
  so it stays memorable rather than decorative.

### Garden Tag Palette (family/category color, `utils/familyColor.ts`)
- **Sage** ({colors.card-tint-sage}): muted green, closest hue to pine
  but a visibly different shade — never a family's accidental "second
  primary."
- **Clay** ({colors.card-tint-clay}): warm terracotta.
- **Dusty Blue** ({colors.card-tint-dusty-blue}): muted blue-gray.
- **Gold** ({colors.card-tint-gold}): warm ochre.
- **Plum** ({colors.card-tint-plum}): muted mauve.
- **Bark** ({colors.card-tint-bark}): warm brown-gray.

### Surface
- **Canvas** ({colors.canvas}): Card/paper surfaces — a step lighter
  than the page background, the top layer.
- **Surface** ({colors.surface}): Page background — a deep warm
  charcoal, not a cool flat gray-black.
- **Surface Soft** ({colors.surface-soft}): Quieter section divisions.
- **Hairline** / **Hairline Soft** / **Hairline Strong**
  ({colors.hairline} / {colors.hairline-soft} / {colors.hairline-strong}):
  Borders and dividers, from quietest to most defined (inputs use
  Strong).

### Text
- **Ink** ({colors.ink}): Primary text — a warm, slightly green-tinted
  off-white, not a cold pure white.
- **Charcoal** ({colors.charcoal}): Body text on tinted card
  backgrounds (garden palette, highlight cards) — a touch dimmer than
  Ink so tinted cards don't glare.
- **Slate** ({colors.slate}): Secondary text.
- **Steel** ({colors.steel}): Tertiary text, footer links.
- **Muted** ({colors.muted}): Disabled, placeholders.

### Semantic
- **Success** ({colors.semantic-success}): A brighter, more saturated
  green than pine — distinguishable at a glance from the brand color
  even though both are "green" (settled balances, completed tasks).
- **Warning** ({colors.semantic-warning}): Clay doing double duty.
- **Error** ({colors.semantic-error}): A muted red, brightened enough
  to read clearly on the dark canvas — desaturated compared to clay so
  the two are never confused. A filled error button takes
  `{colors.on-primary}` text, same as the primary button (white would be
  only 3.31:1 on the dark theme's red).

## Light theme

A true sibling of dark, not a naive CSS invert: warm paper surfaces,
the same pine/clay brand family, deepened where a light ground needs
more contrast to hold 4.5:1. Lives in `theme/colors.ts` as
`lightColors`, selected by `theme/theme.ts`'s `buildTheme(mode)`
factory. The toggle (`ThemeToggleButton`, top nav) persists the user's
choice to `localStorage` and defaults to the OS's `prefers-color-scheme`
when nothing is stored yet.

```
primary: "#2f7a52", primary-pressed: "#255f40", primary-tint: "#e3efe6", on-primary: "#ffffff",
link-blue: "#2f6e8f", link-blue-pressed: "#1f566f",
canvas: "#fffdfa", surface: "#f4f0e6", surface-soft: "#ece6d6",
hairline: "#e4ddc9", hairline-soft: "#ece6d6", hairline-strong: "#cdc3a8",
ink-deep: "#000000", ink: "#201d16", charcoal: "#2a2518", slate: "#6b6354", steel: "#8b8572", muted: "#978f74",
on-dark: "#ffffff",
semantic-success: "#2f7a4a", semantic-warning: "#b5602f", semantic-error: "#c13f30"
```

**Light garden palette** (`utils/familyColor.ts`'s `LIGHT_PALETTE`,
same six-hue order as dark, each pair verified ≥ 4.5:1 text-on-bg):

| Hue | bg | border | text |
|---|---|---|---|
| Sage | `#e7f0e9` | `#4f9c6c` | `#1f4a30` |
| Clay | `#f6e3d6` | `#c1713f` | `#6b3012` |
| Dusty Blue | `#e2eef5` | `#4a86a8` | `#1d425a` |
| Gold | `#f5ecd2` | `#b98b2e` | `#5c430f` |
| Plum | `#eee3f2` | `#8a5aa8` | `#432a54` |
| Bark | `#efe6d7` | `#8a6b45` | `#4a3920` |

## Typography

### Font Families
**Fraunces** (display): A warm, slightly characterful serif, used only
for page-title-tier headings — every page's own `<h1>` (rendered as
MUI's `h4` variant across the app) plus the marketing page's `h1`/`h2`.
This is the one place the system allows itself some personality.

**Inter** (everything else): Body text, buttons, forms, card/section
titles, stat numbers, dense lists and tables. Legible at small sizes,
geometric-humanist, does the actual work of the interface.

Two clearly distinct voices, used consistently: if you're writing a
page's top title, it's Fraunces; anything else is Inter. Don't mix a
third face in.

### Where the fonts come from
Both faces are self-hosted, not loaded from Google Fonts: one variable
woff2 each in `frontend/public/fonts/` (latin subset only), with each
family's SIL OFL licence next to the files. Their `wght` axis is cropped to
the weights in use (Inter 400–700, Fraunces 500–600, the same ranges as the
`@font-face` rules in `index.html`), to keep the preloads small. Fraunces
keeps its whole `opsz` axis, 9–144, so `fontOpticalSizing: "auto"` keeps
working. Those rules are inline in `index.html`'s `<style>` with
`font-display: swap`, and the two files are preloaded. Names outside the
latin range use the fallbacks in the theme's font stacks.
`frontend/scripts/fetch-fonts.mjs` downloads and crops the files. Don't use
a weight outside those ranges without widening it in both places: the
script, then the `@font-face` rule.

### Hierarchy

| Token | Size | Weight | Family | Use |
|---|---|---|---|---|
| `{typography.display}` | 64px | 600 | Fraunces | Marketing hero's headline: this size from `lg` up, then 48px at `md`, 56px at `sm` and 40px at `xs`, always at line height 1.05 |
| `{typography.heading-1}` | 48px | 600 | Fraunces | MUI's `h1` default. Not used as is: only the marketing hero uses that variant, with the `display` sizes and line height |
| `{typography.heading-2}` | 36px | 600 | Fraunces | Marketing section openers. "Sound familiar?" is 42px at `md` and 48px from `lg`, because it stands alone on a stage (`sound-familiar`) |
| `{typography.page-title}` | 30px | 600 | Fraunces | Every page's own title (MUI `h4`) |
| `{typography.heading-3}` | 28px | 600 | Inter | Product tour headlines, 24px below `md` |
| `{typography.heading-5}` | 20px | 600 | Inter | Stat numbers (MUI `h5`) |
| `{typography.heading-6}` | 18px | 600 | Inter | Card/section titles (MUI `h6`) |
| `{typography.body-md}` | 16px | 400 | Inter | Primary body text |
| `{typography.body-sm}` | 14px | 400 | Inter | Secondary body |
| `{typography.caption}` | 13px | 400 | Inter | Helper text |
| `{typography.button-md}` | 14px | 500 | Inter | Button labels |

### Principles
- Negative letter-spacing on the two largest display sizes, `h1`/`h2`
  (-0.5px), and, more subtly, on `h5`/`h6` (-0.1px); `h3`/`h4`/body
  text sit at 0.
- Tightened heading scale: `h3` line-height 1.2, `h5` line-height 1.25,
  `h6` line-height 1.35 — a touch denser than the original draft, since
  these sizes read loose at their original 1.25–1.4.
- Every Fraunces display size (`h1`/`h2`/page-title) sets
  `fontOpticalSizing: "auto"` explicitly — Fraunces is a variable font
  with an optical-size axis, and making the intent explicit avoids
  relying on the browser's own (inconsistent) default.
- Money and date figures use the shared `tabularNums` style
  (`theme/theme.ts`, `fontVariantNumeric: "tabular-nums"`) so digits
  don't jitter horizontally as values update in place (a balance
  changing, a due date). Applied per-figure, not globally — it only
  matters where numbers update live.
- Card/section titles (`h6`) are 600 weight, not a lighter "subtitle"
  weight — a title should read as a title.
- Sentence case everywhere; never all-caps labels.
- Marketing headings use `text-wrap: balance`, and the paragraphs and
  bullets under them `text-wrap: pretty`, so no line ends up as one lone
  word.

## Layout

### Spacing System
- **Base unit**: 4px (8px primary increment)
- **Section rhythm**: Marketing pages use `{spacing.section-lg}` (96px)
  between major bands. The four features of the product tour are 128px
  apart from `md`, and 80px below that, so each reads on its own.

### Grid & Container
- 1200px max-width for marketing and the authenticated app alike.
- Marketing hero: two equal columns, left-aligned headline and CTAs
  beside a small app window (`vignette-frame`), not a centered layout —
  this is a working tool, not a brand-film landing page.

## Elevation & Depth

Three tiers, each a top-edge inset highlight (a hairline "catch the
light" rim) plus a soft drop shadow — defined separately per mode
(`theme/elevation.ts`'s `elevationShadow(mode, tier)`), since a dark
canvas needs a much more opaque shadow than a light one to read at all;
a soft, low-opacity shadow that works on warm paper simply disappears
against a dark background.

| Tier | Dark | Light | Use |
|---|---|---|---|
| 0 (flat) | No shadow; `{colors.hairline}` border | No shadow; light `hairline` border | Default cards, list rows |
| 1 (card) | `inset 0 1px 0 0 rgba(255,255,255,0.05), rgba(0,0,0,0.45) 0px 4px 14px 0px` | `inset 0 1px 0 0 rgba(255,255,255,0.6), rgba(32,23,12,0.10) 0px 4px 14px 0px` | Floated surfaces (interactive-card hover) |
| 2 (floated) | `inset 0 1px 0 0 rgba(255,255,255,0.06), rgba(0,0,0,0.5) 0px 20px 44px -12px` | `inset 0 1px 0 0 rgba(255,255,255,0.7), rgba(32,23,12,0.14) 0px 20px 44px -12px` | Marketing hero's app window (`vignette-frame`), the front object of each `tour-visual`, marketing header's mobile panel |
| Glass | `backdropFilter: blur(16px) saturate(140%)`, `rgba(24,28,21,0.72)` bg, `rgba(255,255,255,0.08)` border | same blur/saturate, `rgba(255,255,255,0.72)` bg, `rgba(0,0,0,0.06)` border | Overlays, command palette |
| Glass header | Same blur/saturate/tint as Glass, but border only on the bottom edge | same | Marketing header, once scrolled |

As of Phase 3b, `CommandPalette.tsx` and `ShortcutsSheet.tsx` are Glass's
first real consumers (`glassSurfaceSx(mode)`) rather than only a
`/styleguide` demo — see "Command palette" and "Keyboard shortcuts"
under "App UX Patterns" below. Glass header (`theme/elevation.ts`'s
`glassHeaderSx(mode)`) shares its blur/saturate/tint values with
`glassSurfaceSx` rather than redeclaring them, and drops the side/top
border Glass uses — the header spans the full viewport width, so a
border on every edge would draw a seam down the sides of the screen too.
Both also set the `-webkit-` prefixed filter, the only name Safari reads
before version 18.

**Interactive cards** (`theme/elevation.ts`'s `interactiveCardSx(mode)`):
hover lifts the card 1px and brings in the tier-1 shadow, timed off
`{motion.duration-base}`; press settles back flat, timed off
`{motion.duration-fast}`. Used for any card that's itself clickable —
not for static display cards.

## Motion

Tokens live in `theme/motion.ts`. Every page/component should import
these rather than hand-rolling a duration or easing curve.

| Token | Value | Use |
|---|---|---|
| `{motion.duration-fast}` | 120ms | Press/active feedback, list-item entrance |
| `{motion.duration-base}` | 200ms | Hover feedback, fade/scale entrances |
| `{motion.duration-slow}` | 360ms | Reserved for larger, slower transitions |
| `{motion.duration-count}` | 800ms | A number counting up to its value (hero vignette's expense total and its shares) |
| `{motion.ease-out}` | `cubic-bezier(0.4, 0, 0.2, 1)` | The default easing for every variant below |
| `{motion.ease-spring}` | `{ type: "spring", stiffness: 300, damping: 30 }` | Available for a bouncier feel; not used by the current variants |

**Variants** (framer-motion `Variants` objects, all exported from
`theme/motion.ts`):
- `fadeRise` — opacity 0→1 with a 12px rise; the default "something new
  appeared" entrance.
- `routeFade` — pure opacity 0→1, no `y` rise. Used only for the app
  shell's route transition (`Layout.tsx`, wrapping `<Outlet/>` in
  `AnimatePresence mode="wait"`) — a route swap can't use `fadeRise`'s
  rise without risking layout shift between two pages of different
  height, so it gets its own shift-free variant instead.
- `scaleIn` — opacity + scale 0.96→1; for a surface that should feel
  like it's "popping in" (a dialog, a tooltip-like panel).
- `staggerChildren` / `listItem` — a container/child pair: wrap a list
  in `staggerChildren`, each row in `listItem`, and rows cascade in with
  a 60ms stagger instead of all appearing at once.
- `growFromBaseline` — a chart bar sliding out from behind its zero
  baseline over `{motion.duration-count}`. It moves instead of scaling,
  so its rounded end keeps its shape. Its parent has the bar's final
  width and clips it.
- `pop` — scale 1→1.15→1, opacity untouched. Feedback on something
  already visible (the hero vignette's assignee avatar, just before
  their task is checked) rather than an entrance, which is why — unlike every
  variant above — it never touches opacity. Its states are named
  `rest`/`active`, not `hidden`/`visible`, since the element never
  leaves the screen; switching `animate` from `"rest"` to `"active"`
  plays the pulse once, and switching back to `"rest"` re-arms it for
  the next replay.
- `withReducedMotion(variants, reduced)` — wraps any of the above;
  under `prefers-reduced-motion: reduce` it collapses every variant to
  an instant opacity-only transition (no position/scale change, no
  stagger delay).
- `cssTransition({ property: [seconds, delay?] })` — `sx` for a plain CSS
  transition on `{motion.ease-out}`, which turns itself off under the same
  setting. For a style that moves both ways between two states (the hero
  vignette's strike and cards, the marketing header's ground); use a
  variant for an entrance.

Every motion usage in the app must respect that setting: variants through
`withReducedMotion`, CSS transitions through `cssTransition`, and a direct
`animateSingleValue()` call (the hero vignette's counting amounts) with its own check.
Motion is additive polish, never a dependency for understanding the UI.

On the marketing pages, animate with `m` (e.g. `m.div`), not `motion`:
`MarketingLayout` wraps them in a `strict` `LazyMotion` that fetches the
animation features (`components/marketing/motionFeatures.ts`, `domMin`)
on their own once the page has painted, so the full `motion` component
stays out of what `/` downloads. `domMin` has no gestures, drag or layout animation; switch it
to `domAnimation` or `domMax` if a marketing component needs them. The
signed-in app keeps using `motion`. If the features fail to load,
`MarketingLayout` forces framer's inline opacity and transform to their
end state, so nothing stays hidden. An element with an inline transform of
its own marks it `data-own-transform` to opt out (GroupChat does).

`vignetteTimeline` (`theme/motion.ts`) is a plain object, not a
`Variants` — `{ avatarPop: 1.5, expense: 4, activity: 7.5, end: 12 }`,
seconds from loop start to each beat of the marketing hero vignette. It
is that one component's own schedule, not a reusable token. Within a beat
the vignette uses the shared durations: `{motion.duration-slow}` for its
moves and for the wait between Daniel's avatar and his checkbox,
`{motion.duration-count}` for the amounts, and `{motion.duration-fast}`
and `{motion.duration-base}` for the fades in the feed.

`chatTimeline`, beside it, is the same kind of schedule for the marketing
page's group chat (`sound-familiar`): the gap between messages as they
arrive, and when each part of the change into the list starts.

**When motion is allowed:** a state change (a tab switching, a status
updating, an FAQ row expanding), the entrance of genuinely new content
(a list loading in, a dialog opening), feedback confirming an action
worked (a checkbox completing, a skeleton resolving to real content), a
product visual's single scroll-triggered entrance on the marketing page
(`ScrollReveal`, below, or the `contribution-chart`'s marks), or that
page's group chat turning into a list (`sound-familiar` in "Cards & Containers"). **When it isn't:** pure
decoration, or anything that loops or plays continuously — there are three
named exceptions (the third, the auth brand panel's moments, is described
below). The first is a loading skeleton's shimmer sweep, which
is one-way and still freezes to a static panel under reduced motion rather
than looping indefinitely. The second is the marketing hero vignette
(`vignetteTimeline` above): it loops only because it has a visible pause
control, it pauses itself on hover, keyboard focus, when scrolled
off-screen, and when the tab is hidden, and under reduced motion it never
animates at all, showing its final state statically from first render. The
full rules are under `hero-vignette` in "Cards & Containers".

**Auth moments crossfade** (`components/auth/AuthBrandPanel.tsx`): the
brand panel's rotating line is a plain CSS opacity crossfade through
`cssTransition`, no framer-motion, since /login and /signup never load it.
The outgoing line fades out over `{motion.duration-slow}`, and the incoming
one fades in over the same duration after waiting that long, so two lines
never show through each other. It is the third looping exception, on the
hero vignette's terms: a visible pause control, a pause on hover, keyboard
focus and a hidden tab, and no rotation at all under reduced motion. Rules
under "Auth layout" in App UX Patterns.

**Scroll reveal** (`components/marketing/ScrollReveal.tsx`): below the
hero, how a product visual comes in on the marketing page — each one
plays `fadeRise` (through `withReducedMotion`) once, the first
time about 25% of it scrolls into view (a smaller share, about 10%, for
one taller than the viewport, so it doesn't have to leave the screen
entirely to ever cross 25%). It never replays. The trigger is a hook,
`components/marketing/useReveal.ts`, for a visual that has to move its own
parts instead of coming in whole. Headings and body text
next to it never animate, and are in the first render like everywhere
else on the page. An instance already on screen, or already scrolled
past, when the page loads (a `#section` deep link) is simply shown, with
no entrance — it's in the DOM and readable by a screen reader either
way, since only `opacity`/`transform` are gated, never `display` or
`visibility`. `components/marketing/LazyVisual.tsx` pairs with it for
visuals big enough to code-split: it mounts a lazy component once it's
within about 600px of the viewport, or at the first Tab press, because
focus skips a control that isn't mounted. It sits behind Suspense and the
shared `PreviewBoundary` error boundary (also used by the hero's own vignette),
showing a quiet still panel until then or if it fails to load. The panel
and the visual both fill the height the page reserves for them, so
nothing shifts. A visual that sits straight on the page's ground passes
`placeholder={null}`, so no card shows where none will be.

## Shapes

### Border Radius Scale

| Token | Value | Use |
|---|---|---|
| `{rounded.xs}` | 4px | Tag chips |
| `{rounded.sm}` | 6px | Chips, tooltip |
| `{rounded.md}` | 10px | Buttons, inputs |
| `{rounded.lg}` | 16px | Cards |
| `{rounded.xl}` | 20px | Larger feature panels (marketing), the emergency card |
| `{rounded.full}` | 9999px | Avatars, pill badges only |

Buttons stay rectangular — not pills — the same sober-but-slightly-
warmer geometry as before, just a touch softer (10px, up from 8px) to
match the warmer palette.

## Iconography

**Outlined**, not Rounded. MUI's Outlined icon set uses thin, uniform
strokes that match Inter's geometric-humanist letterforms and the app's
hairline-weight borders; Rounded's soft, thick terminals would clash
with the rectangular 10px-radius button geometry everywhere else in the
system. One icon per resource, defined once in `theme/icons.ts` and used
everywhere that resource appears in a label/empty-state/nav context —
not for ad-hoc action icons ("add parent", "invite sibling"), which keep
their own, more specific icon.

| Resource | Icon |
|---|---|
| Dashboard | `DashboardOutlined` |
| Tasks | `AssignmentOutlined` |
| Expenses | `AttachMoneyOutlined` |
| Documents | `DescriptionOutlined` |
| Parents | `ElderlyOutlined` |
| Calendar | `CalendarMonthOutlined` |
| Family | `GroupsOutlined` |
| Activity | `TimelineOutlined` |
| Settings | `SettingsOutlined` |

`theme/icons.ts` also defines a second group — shared UI-control icons,
not tied to any resource, used wherever that control itself appears:

| Control | Icon |
|---|---|
| Menu (nav toggle) | `MenuOutlined` |
| Close | `CloseOutlined` |
| Pause | `PauseOutlined` |
| Play | `PlayArrowOutlined` |
| Repeats (recurring task) | `RepeatOutlined` |

## Components

### Buttons

**`button-primary`** — The dominant action on any screen. Background
`{colors.primary}`, text `{colors.on-primary}`, rounded `{rounded.md}`.
Pressed state deepens to `{colors.primary-pressed}`.

**`button-secondary`** — Outlined, for secondary actions. Background
transparent, text `{colors.ink}`, border `1px solid {colors.hairline-strong}`.

**`button-text`** — Quietest action. Background transparent, text
`{colors.ink}`, rounded `{rounded.sm}`.

**`button-link`** — Inline text link. Text `{colors.link-blue}` — never
pine; the two roles (navigate vs. act) stay visually distinct.

**`button-destructive`** — The confirm button of a destructive dialog
(`color="error"`, filled). Background `{colors.semantic-error}`, text
`{colors.on-primary}`, shaped like `button-primary`. Both tokens take the
light theme's overrides there (white on `#c13f30`); in dark the text is the
dark ink, since white would be only 3.31:1 on the red.

### Cards & Containers

**`card-base`** — Standard content card. Background `{colors.canvas}`,
rounded `{rounded.lg}`, border `1px solid {colors.hairline}`.

**`card-feature-sage`** / **`-clay`** / **`-dusty-blue`** / **`-gold`**
/ **`-plum`** / **`-bark`** — The garden-tinted cards used for
family-color tagging. Each uses its `card-tint-*` background, text
`{colors.charcoal}`.

**`card-highlight`** — The one card family allowed real visual weight
outside the garden palette: gold background with a clay border, used
for the parent "key info" card (`components/ParentKeyInfo.tsx`) —
emergency-relevant info should look different from everything around
it.

**`emergency-card`** — `components/EmergencyCard.tsx`, the printable
one-pager rendered by `EmergencyCardPage`. Canvas background, hairline
border, 20px rounded corners, 32px padding, capped at 560px wide. Field
labels are `<dt>` set in `{typography.caption-bold}` (sentence case, no
transform) rather than the small-caps-style uppercase + letter-spacing
treatment Typography's "Don't" rule forbids; the bolder weight keeps
them scannable at arm's length without it. Each field row carries
`data-field="<Parent key>"` so a consumer can target one field directly.
The card owns only its own look and content — loading/error states, the
back/print buttons, and the print stylesheet (`index.css`'s
`.print-card` rule) stay on `EmergencyCardPage`.

**`vignette-frame`** — `components/marketing/VignetteFrame.tsx`, the
marketing hero's mini app window: `{colors.canvas}` title bar over a
`{colors.surface}` body, hairline border, `{rounded.lg}`, tier 2 shadow.
The title bar holds the brand mark (decorative, hidden from screen
readers) and an optional right-aligned `action`. No traffic-light dots:
it should read as Caretree, not as a screenshot of a Mac. Its height is
fixed per breakpoint: 548px at `sm` and at `lg` and up, 608px at `md`
below 1000px and on phones from 390px, 568px from 1000px up to just
below `lg`, and 632px below 390px (`narrowPhone`), where text wraps the
most. That way the preview can load inside it without moving the page. In
px, like the theme's type sizes, so the two keep fitting at any browser
font size. MUI sizes `subtitle1`, chip labels and icons in rem, so the
frame sets those in px for its content (`pxType.ts`). Without children it
shows a still placeholder in the preview's own layout, also hidden from
screen readers. A `height` prop replaces those breakpoints for a visual with its
own responsive height, as `tasks-visual` does, and a `placeholder` prop
replaces the still mockup (or, passed `null`, leaves the body empty).

**`hero-vignette`** — `components/marketing/HeroVignette.tsx`, what plays
inside `vignette-frame`: the demo's Marsh family, on real components and
the demo's own strings (`marshFixture.ts`). From the top:
- `FamilySection` with an "Open tasks" count, over three task rows:
  checkbox, title, due-date chip as on the Tasks page, assignee avatar.
  The rows are one each for Daniel, Sarah and Kevin, because the page's
  promise is that no one sibling carries it all. A done row is struck
  through in `{colors.slate}`, and the count follows the rows. Titles get
  6px above and below up to 965px, the widths where two in a row can wrap,
  so they stay 12px apart instead of reading as one block. A one-line
  title's row stays 44px, and the frame's heights already have the room.
- One expense: description, amount chip, who paid, and a share for each
  of the three siblings.
- One list of `ActivityItem`, the row `ActivityFeed` uses, always showing
  two lines. When a new one arrives, the oldest fades out whole, so no
  line is ever cut by the bottom edge.

The checkbox belongs to this preview only. The app sets a task's status
with a dropdown, because it has more than two; don't copy the checkbox
into the app. Avatars use the garden palette's background and text pair,
because `FamilyAvatar`'s white on a border colour is below AA; the family's
own avatar gets there with its `highContrast` prop. The siblings take the
first three garden colours in order, so they always differ.

The loop lasts 12s, on the beats in `vignetteTimeline`:

| At | What happens |
|---|---|
| 1.5s | Daniel's avatar does `pop`. `{motion.duration-slow}` later "Refill metformin" is checked, and a line is drawn through it |
| 4s | The copay card slides up over the pharmacy one, with a hairline and a tier 1 shadow that fade once it has settled, and its total and three shares count up together |
| 7.5s | The oldest line fades out, the other moves down, and Sarah's upload fades in above it |
| 12s | Everything goes back to the start, the copay card by sliding down again |

- **Pausing** (`useVignetteLoop.ts`): the loop stops while a mouse is over
  the window, while keyboard focus is inside it, while less than 30% of it
  is on screen, while the tab is hidden, or after the pause button in the
  title bar is pressed. Each reason stands alone, so all of them have to
  clear. The step then plays the time it had left. Pressing Play clears
  the mouse and the focus too, so the loop starts at once; they pause it
  again only when they next arrive. A touch or a mouse click on a checkbox
  doesn't leave it paused. The pause button shows only the visitor's own
  choice, not the other reasons.
- **Clicks**: the checkboxes always work. A task the visitor has toggled
  is theirs, and the loop never changes it again.
- **Reduced motion**: the finished state, still, with no pause button.
  The checkboxes still work. Changing the setting takes effect at once.
- **Nothing resizes**: both expense cards share one grid cell, and the
  feed moves by transform, so the loop causes no layout shift.
- **Screen readers**: one labelled group, with no live region. A counting
  amount is hidden from them, beside its final value.
- **Loading**: a separate chunk, requested as soon as the headline has
  painted (`utils/afterFirstPaint.ts`), with the empty `vignette-frame` in
  its place until it arrives, and for good if it fails.

**`chat-bubble`** — `components/marketing/GroupChat.tsx`, the siblings'
group chat. A bubble is flat, with no border or shadow, so it never reads
as a card. It's tinted with its sender's garden colour, never pine and
never a messaging app's blue, and holds the sender's name, the time and
the message, all in the text colour of the same pair. The corner beside
the avatar is squared off. Daniel's messages are on the right, because
he's who the demo signs a visitor in as. The mess is in the layout:
uneven widths, edges that don't line up, and gaps that follow the time
between messages, with more of all that from `md`. Nothing is tilted. The
chat is an ordered list, and each message reads "Sarah, 9:14 PM: …" to a
screen reader.

**`caretree-list`** — `components/marketing/CaretreeList.tsx`, what three
of those messages come to: a task, a document and an expense, from the
same records the demo account holds. Rows are split by hairlines. Each
has an icon tile in its feature's garden colour, a title, and the details
its own page shows. The total is plain ink, not the pine chip of the
Expenses page, because pine is for the dominant action here. Row titles
aren't headings.

**`sound-familiar`** — `components/marketing/SoundFamiliar.tsx`, the
stage where that chat turns into that list as the page scrolls. The stage
sticks under the header while its track, 190svh less the header, scrolls
past. Heading beside the chat from `md`, above it below that.

The section stands alone on its stage, so from `md` it's larger than the
page around it. The heading is 48px (42px at `md`, so it stays on one
line), where other sections have 36px. If the window is at least 46rem tall too, the chat and the list both take a
larger size ("large" in the front matter): text, padding, gaps, avatars
and icon tiles grow together, and the chat fills a little over half of the
stage at 1440x900. Shorter windows keep the smaller size. So does the
layout without a stage, where the two share the width.

| Moment | What happens |
|---|---|
| The chat is a third of the way up the window | Its messages come in one by one, 240ms apart, each like `fadeRise`. Only once |
| 55svh into the hold | The two messages that turn into nothing fade out. The other three move to their rows and fade as they get there, the list's frame fades in behind them, and each row follows. 0.68s in all |
| Back above that point | The three messages fade in and move back at once, with nothing waiting its turn, and the other two come in last. 0.36s in all |

- **Scroll picks the state, a clock plays it.** Nothing is tied to the
  scroll position, so nobody can stop it halfway. Turning around in the
  middle carries on from wherever everything is, because these are CSS
  transitions.
- **Colour carries over**: Sarah, Kevin and Daniel have the colours of
  tasks, documents and expenses, so each message lands on an icon tile of
  its own hue.
- **The moves are measured** (`useTravel.ts`), from layout boxes rather
  than what's on screen, and again whenever one changes size.
- **Nothing resizes**: the chat and the list share one grid cell, and
  only opacity and transform change, so there is no layout shift.
- **Reduced motion, or a window too short for the stage**: no track and
  nothing sticky. The chat and then the list are simply both there, side
  by side from `md`. The height limit is the stage's measured height plus
  a little, in rem. It's checked against `svh`, as is the one for the
  larger size, not with a `min-height` query, which could flip in the
  middle of a scroll as a phone's browser bars come and go. Changing the
  setting or the window takes effect at once. If the section's copy or
  rows change, measure it again.
- **Screen readers** get both lists at all times, in order, with no live
  region. Nothing in either takes focus.

**`tour-visual`** — the picture beside each feature of the product tour.
There are four, one file each, and each is a different kind of object, so
the page never shows one card in four colours. They share these rules:
- Everything in them is the demo's Marsh family, worded as the app words
  it: the same names, amounts and dates the demo account opens with.
- They are pictures, not controls. The buttons and checkboxes of the real
  page are left out, and nothing takes focus. Each is a labelled
  `group`, and the titles inside aren't headings.
- Objects may overlap, but only over blank paper. No text is ever
  covered.
- The front object has the tier 2 shadow. Any colour added around the
  app's own pieces is the feature's garden hue, never pine.
- `ProductTour.tsx` reserves the height, because the visual itself is a
  separate chunk. The numbers are measured from the content at every
  width down to 320px, with its padding and the widest date. Measure
  again after changing a visual's text or sizes. Type is in px, as in
  `vignette-frame`.

**`demo-break`** — `components/marketing/DemoBreak.tsx`, documented
with the marketing page's own sections above since it carries no content
beyond that page's own copy.

**`contribution-chart`** — `components/marketing/ContributionChart.tsx`,
who has carried what, straight on the page's ground. One row per sibling,
ranked by tasks finished, then money, then name.
- Tasks and dollars never share an axis. Each measure has its own header,
  baseline and column. A finished task is one mark you can count; money
  is one bar. Both are 12px tall, so the two read as one chart.
- Clay marks and sage bars are the Tasks and Expenses hues. A sibling's
  own hue is only on the avatar. Text is ink or slate, never a mark's
  colour.
- The bar's sage is 2.93:1 on the light ground, just under the 3:1 a mark
  should have by itself. It's allowed here because every bar has its
  value printed at its end. Don't use it for a mark without one.
- A zero is written "0" beside an empty baseline. It gets no colour, icon
  or label of its own.
- It's one real `<table>` with a hidden caption. The marks and the big
  values are `aria-hidden`; a screen reader gets the detail line instead
  ("6 of 20 tasks finished"), which is always in the DOM. Hover, focus
  and tap only make it visible, and nothing moves when they do.
- Names, values and baselines are there from the start. Each row's marks
  come in once, when the row scrolls into view: tasks one after another
  (`staggerChildren` with `scaleIn`), money with `growFromBaseline`.

**`tilted-paper`** — a card meant to read as a printed page, not an app
screen: rotated a couple of degrees, in a nested `ThemeProvider`
(`buildTheme("light")`, built once) so it's always light — the print
stylesheet's own rule for this card (`index.css`'s `.print-card`). Its
shadow comes from the real page's own mode instead
(`elevationShadow(mode, 2)`), since a light card needs far more shadow
to lift off a dark canvas than a light one. `currentColor` content (the
logo's `mono` mark) needs an explicit `color` on its ancestor, set to the
nested theme's ink — otherwise it inherits the real page's.

**`emergency-card-spotlight`** — `components/marketing/EmergencyCardSpotlight.tsx`.
The real `EmergencyCard` as `tilted-paper`, on the left, with the heading
and paragraph to its right from `md`; below that the text comes first.
"Allergies", "Current meds" and "Who to call" each sit at the end of a
thin leader that starts at the matching field's caption and runs parallel
to the card's text, so it never crosses a value. From `md` the labels
share the text column's left edge. Below it they are pills on the page's
surface color: beside the card on tablets, over its right edge on phones,
where the card keeps its full width. Leaders and labels are placed in the
card's own tilted plane. They are `aria-hidden`; the card is one labelled
`figure`, and its title is a `p`, not a heading.

**`how-it-works`** — `components/marketing/HowItWorks.tsx`'s own
numeral-and-hairline pattern, documented with the marketing page's own
sections above. Each step's numeral and hairline live in one 32px gutter
column, shared by every step so they always line up; the numeral is a
plain Fraunces digit, `aria-hidden` along with its hairline, since the
`<ol>` already gives each step its position — a visible number here
would double up with a screen reader's own "1 of 3." The numeral's own
grid row uses CSS's own baseline alignment (`align-items: baseline`) so
it sits on the step's title's first line at any width, rather than a
hand-placed offset that would drift as font sizes or line-heights
change. The hairline is a separate element: one per step, absolutely
positioned against that step's own box (not its numeral's), stretched to
the step's full rendered height — content, visual, and the space before
the next step, folded into this step's own padding rather than a margin
outside it — so the line runs through that gap instead of stopping short
of it, with no hardcoded length. The next step's segment picks up
exactly where the last one ends. The numeral sits on top of the line in
a small box painted the section's own ground colour, which is what reads
as a gap rather than a line drawn through the digit — an even ~8px (4px
above, 4px below), from a fixed-height, flex-centred inner box around
the glyph rather than the glyph's own line-height, which isn't exact
enough across fonts to keep the two sides equal. The last step gets no
segment below its own numeral, so the line stops there instead of
trailing off past it. Every grid in this pattern uses `minmax(0, …)`
tracks rather than a bare `fr`, the standard fix for "grid blowout" —
without it, one wide unbreakable child (the invite code, a long document
title) forces its whole column wider than the viewport, and
`overflow-x: clip` on the page root hides the result instead of showing
a scrollbar. Step 3's row titles wrap rather than truncate — never an
ellipsis — with the detail dropping to its own line first wherever a row
is too narrow for both.

**`privacy-trust`** — `components/marketing/PrivacyTrust.tsx`, `#privacy`.
An h2 sits above a `<ul role="list">` of four claims. No cards, icons or
colour fills: the claims read as plain fact, not another feature pitch.
From `sm` the four sit in an open 2x2 grid, divided only by a hairline
cross — a `borderBottom` on the top row and a `borderRight` on the left
column, never on the grid's outer edges. Below `sm` it collapses to one
column, with a hairline between claims and none above the first. Each
claim is its own `h3` (19px Inter, the copy doc's bold lead, period kept)
and a short paragraph that fills its cell up to `52ch`, with
`text-wrap: pretty` so it doesn't end on a stray last word.
`UnbrokenHyphens` keeps "out-of-the-loop" on one line. Each cross
line is its own `border*Width` longhand: inside a responsive value, the
`borderTop`/`borderRight`/`borderBottom` shorthand resets the divider
colour back to text colour, a trap the next responsive hairline should
avoid.

**`faq-accordion`** — `components/marketing/Faq.tsx`, `#faq`. A centred
800px column, eight `h3 > button` rows in a `<ul role="list">`, hairlines
above the first and below each row, 56px min height, no side padding.
The question (18px/600) sits left, a `theme/icons.ts` chevron right,
pulled out by its own glyph's 6px inset to meet the hairline's end.
Hover-capable devices turn both `primary.main`, via `cssTransition` on
`color`, with no background fill. The panel expands with
`grid-template-rows` 0fr to 1fr. The region role is on the inner box,
which is hidden while closed, so screen readers find a region only for
open rows.

**`final-cta`** — `components/marketing/FinalCta.tsx`, with its
illustration in `GardenHills.tsx`. Centred text on paper, above four
hills. The logo's tree stands on the nearest one, beside a plant label
with the invite code from How it works. That hill is paper too, so the
section has no bottom hairline. The drawing never stretches: a wider
window shows more of it, and below `sm` all of it but the label is drawn
at three quarters size. The front hill is drawn last, over the foot of
the trunk and the stake. Nothing in it moves, and it's hidden from screen
readers.

**`tasks-visual`** — `components/marketing/TasksVisual.tsx`, an app
window (`vignette-frame`) open on the Tasks page. Five rows with the
page's own chips: three overdue, two that repeat, one with its note open.

**`expenses-visual`** — `components/marketing/ExpensesVisual.tsx`, one
split expense as a big receipt with a torn bottom edge: the amount at
60px, then each share and whether it's settled. The family's balances lie
over its blank bottom corner, in a `FamilySection`, with the wording and
colours of the Expenses page.

**`documents-visual`** — `components/marketing/DocumentsVisual.tsx`, a
dusty blue folder with a file list in it, and one of those files open as
a page on top. The page has nearly square corners, sticks out past the
folder, and is square to the grid. Tilt belongs to the emergency card.
The open file's row has the page's colour and, where the two are side by
side, runs on underneath it. Side by side from 680px to `md` and from
`lg`; at other widths the page is under the list.

**`activity-visual`** — `components/marketing/ActivityVisual.tsx`, the
feed strung along a plum line, and the weekly digest it turns into: an
email on paper, half out of a plum envelope. The pocket covers only the
blank foot of the page. The email has the words `mailer/resend.go` sends,
and lists the entries from the last seven days. Its lines and the feed's
come from one function, `describeActivity` in `utils/activity.ts`. Side
by side at the same widths as `documents-visual`. Where the feed is on
top, it stops after four entries.

**`hero-backdrop`** — `components/marketing/HeroBackdrop.tsx`, the ground
behind the marketing hero and its transparent header. Three quiet layers,
all static CSS and inline SVG: a pine glow behind the app window, a
fainter clay glow low on the left, and thin contour lines like the grain
around a fork in a piece of wood. The lines follow the logo's own trunk
and three branches, so the pattern belongs to this product; they fade out
before they reach the text or the header. The clay glow and the lines are
for `md` and up; below that, too little of them shows around the app
window. The pine glow and the lines are sized from the app window, so
they follow its height. A fine static grain runs through both glows, because Firefox and
Safari would otherwise show them as rings; the strengths in the front
matter are averages over it. Light and dark are tuned separately. It's
the only decorative background in the system: don't reuse it behind app
screens, and if it's ever the first thing you notice, turn it down.

**`prose-page`** — `components/marketing/ProsePage.tsx`, the shell behind
`/privacy`, `/terms`, and `/about`: a Fraunces h1, an optional 18px
intro and "last updated" date, then a run of `ProseSection`s (a Fraunces h2
at 22px over a 16px body). The title block and each section sit in a
centred 680px column. Anything else on the page, like the diagram on
`/about`, can use the full page width. `ProseList` and `Lead` make a
bulleted list whose items each open with a bold lead.

**`story-placeholder`** — `pages/AboutPage.tsx`. A dashed outline around
bracketed text that Chase still has to replace. Dashed means unfinished:
don't use it on finished content, and don't ship the page with one left.

**`architecture-diagram`** — `components/marketing/ArchitectureDiagram.tsx`,
on `/about`. What calls what: the browser, the Go API's layers and jobs,
Supabase, and Resend. Boxes and connectors are cells of one grid,
so every connector ends on a box at any width. In the row, the request path
runs straight from the browser to Postgres, and services reaches down far
enough for its calls to storage and Resend to pass under repositories. In
the stack, those two calls run down the right side, around the boxes
between. No garden colours: on the public pages each of those stands for
a feature. Screen readers get one paragraph in place of the drawing.

### Inputs & Forms

**`text-input`** — Background `{colors.canvas}`, border
`1px solid {colors.hairline-strong}`, rounded `{rounded.md}`, 44px
height. Focused state switches the border to `2px solid {colors.primary}`.

**Password field (`components/PasswordField.tsx`)** — Every password
input is a `PasswordField`, a `TextField` with a show/hide `IconButton` at
the end (`Visibility` / `VisibilityOff` outlined icons, `edge="end"`, in the
tab order, `aria-label` "Show password" / "Hide password" with `aria-pressed`,
and a `Tooltip` per Icon-button tooltips). Pressing it keeps focus in the
input. While the field is focused and Caps Lock is on (read from
`getModifierState("CapsLock")` on keydown and keyup), a second helper line
reads "Caps Lock is on" with a small warning icon, in a `role="status"`
region. The words are `text.primary` and only the icon takes the
`warning` hue, because `warning.main` text on the light paper is under 4.5:1.
An error or helper text stays on the first line.

**Strength meter (`components/PasswordStrengthMeter.tsx`)** — Under a
new-password field: four 4px segments (2px radius, 4px gap) filled to the
strength, clay at 1, gold at 2, sage at 3 and 4 (the garden `border` tones
for the current mode), unfilled in `divider`. The label sits to the right in
`text.secondary`, 13px, once anything is typed: "Too short", "Okay", "Good",
"Strong", "Very strong". A password long enough to rate that still breaks a
rule (the email, the 72-byte cap, or a rule error the field is showing,
e.g. the server's on the reset page) never reads as strong: the bar stops
at one clay segment and the label reads "Doesn't meet the rules". Below it, the requirements checklist is always
visible so the rule is known up front: `CheckCircle` (sage) and
`RadioButtonUnchecked` 16px icons, met rows in `text.primary`, unmet in
`text.secondary`, in a `role="list"` `ul` whose `id` the field names in its
`aria-describedby` (`PasswordField`'s `describedBy`, after any helper text),
so the rules are read on focus. A visually hidden `aria-live="polite"` line
announces the label only when it changes. Colour is never the only signal. The meter is
guidance; the rule itself (at least 8 characters, at most 72 bytes, not the
account's email) lives in `utils/password.ts` and matches
`backend/api/internal/service/validation.go`, so the two change together.

**Validation timing (`hooks/useBlurValidation.ts`)** — A field is checked
when it loses focus, not on each keystroke. Once it shows an error it
re-checks as the user types, so the error clears the moment it is fixed.
Pressing a button outside the field (Cancel, the submit button) does not
validate: the new error lines would resize the dialog under the cursor and
swallow the click, so that case is left to the submit check. The hook records
a capture-phase `pointerdown` on a `button` or `[role=button]`, because Safari
and macOS Firefox don't focus a button on click, and clears it once that
press's `click` has run (or a second after release, when a press dragged off
the button never clicks), or on `pointercancel`. Not on `pointerup`: on touch
the blur arrives with the mouse events sent after the finger lifts, and iOS
Safari gives it no `relatedTarget`. A keyboard Tab to a button is caught by
the blur's `relatedTarget`. A button inside the field's own wrapper, like the show/hide
toggle, still counts as a normal blur.
Submitting checks every field and focuses the first invalid one. Shared
validators are in `utils/validation.ts`.

**Error copy (`utils/authErrors.ts`)** — Messages for failed auth requests
(network, rate limits, wrong credentials, server rules) come from
`friendlyAuthError(err, context)`, not from each page, so the wording stays
in Brand Voice everywhere.

### Feedback

**`tooltip`** — Inverse-polarity: background `{colors.ink}` (the
page's own text color, which reads as light-on-dark here), text
`{colors.surface}` (dark), arrow pointer, 400ms hover delay. Every
icon-only button in the app (delete, download, attach receipt, copy
invite code, etc.) carries one — an `aria-label` alone isn't enough
for a sighted mouse user to know what an icon does before clicking it.

### Navigation

**Sidebar (App, desktop)** — `components/Sidebar.tsx`, a permanent
left `Drawer`, 240px expanded / 72px as an icon rail, collapse state
persisted to `localStorage`. Active route: 4px left bar in
`{colors.primary}` + `{colors.primary-tint}` background + pine icon —
label text stays `{colors.ink}` at weight 600, never pine (pine is
never body text, per "Don't" above). Tooltips on every item when
collapsed. See "Responsive nav" below for the full spec.

**Bottom tab bar (App, mobile)** — `components/MobileTabBar.tsx`, a
fixed `BottomNavigation` with the 4 highest-frequency destinations plus
a "More" entry opening `components/MoreSheet.tsx`. Browser tab title
updates per route (`"<Page> · Caretree"`) via `Layout.tsx`'s own effect,
driven by `components/nav/navConfig.ts`'s `allNavItems`.

**Marketing header** — `components/marketing/MarketingHeader.tsx`, a
sticky 64px bar (`marketing-header`): logo, four section links, Log in
(signed out only) and the primary CTA. It has two states. At the top of
the page it is transparent with no visible border, so the hero runs up
behind it; past 8px of scroll it takes the Glass header surface
(`marketing-header-scrolled`), fading over `{motion.duration-base}`, or
switching at once under reduced motion. The 1px bottom border is always
there and only changes colour, so the bar never changes height. Links
are `{colors.ink}`, not `{colors.slate}`: in light mode slate drops to
about 4:1 when the glass passes over a pine button.

### Logo & Brand Mark

**Mark** — one trunk forks into three branches, each ending in a small
leaf-node: three siblings on one shared trunk, not a generic tree
silhouette. Drawn at `viewBox="0 0 64 64"`, branches in `{colors.primary}`
(pine), leaf-nodes in `{colors.clay}` — the same pine-dominant/clay-accent
relationship as everywhere else in the system. Chosen over two other
explorations (a three-circle canopy, a sheltering arch — see
`docs/brand/EXPLORATION.md`) because it stayed legible and distinct at
16px; the other two either read as generic tree clipart or became an
ambiguous squiggle at favicon size.

**Component** — `components/Logo.tsx`, `<Logo variant="full" | "mark"
size={number} color="brand" | "mono" />`. `variant="full"` renders the
mark plus the "Caretree" wordmark; `variant="mark"` renders the glyph
alone (compact spaces, a future PWA splash, anywhere the wordmark would
be redundant). `color="mono"` draws the whole mark in `currentColor`
instead of pine/clay, for contexts where the surrounding CSS already
controls color — currently only the emergency card's print header, since
`index.css`'s `.print-card` rule forces `color: #000` to save ink and a
hardcoded pine/clay fill would ignore that. Used in the marketing header,
the app shell (`Layout.tsx`, both the desktop bar and the mobile top bar),
the auth pages (the brand panel from `md` up, above the form below it), and
the emergency card's print header.
Every one of those previously rendered the word "Caretree" as a plain
`Typography` — replace rather than duplicate if you find another one.

**Typeface exception** — the wordmark sets "Caretree" in Fraunces at
600 weight with `-0.02em` tracking, sized relative to the mark
(`size * 0.68`), not from the `typography` type scale above. This is the
one deliberate exception to "Fraunces only for page-title-tier headings":
a logotype is a fixed brand asset, not a heading in the content flow, the
same way a wordmark in any real brand system sits outside that brand's
own type scale.

**Favicon / app icon set** (`frontend/public/`) — `favicon.svg` /
`favicon.ico` / `apple-touch-icon.png` (180) / `icon-192.png` /
`icon-512.png`, all generated from `docs/brand/favicon-tile-source.svg`:
the same mark on a solid pine (`#1f5c42`) rounded-square tile, glyph in
warm cream (`#faf7f1`) with clay leaf-nodes — a self-contained
high-contrast tile reads in a browser tab regardless of OS light/dark
chrome, which the bare pine-on-transparent mark alone would not.

**Social card** (`frontend/public/og-image.png`, 1200×630) — the image a
link preview shows, always dark. On a flat `{colors.canvas}` ground: the
logo top left, the tagline "So no one sibling carries it all." in Fraunces
600 at 90px over three set lines ("So no / one sibling / carries it all."),
and one supporting line in Inter 28px, `{colors.slate}`. The 90px size is
the card's own, above the `typography` scale, because the card is mostly
seen about 500px wide. On the right is the marketing hero's real app window
(`vignette-frame`, tier-2 shadow), captured from the running site and never
redrawn. It runs off the bottom edge in the gap under the expense, so no row
is cut through. Everything else keeps a 64px margin, since some apps crop or
round the corners. Pine and clay appear only in the mark and inside the
window. The layout is `frontend/scripts/og-card/card.html`. Regenerate the
card after any change to the hero window, the logo or the tagline: run
`npm run build && npx vite preview --port 4179`, then
`node scripts/render-og-image.mjs http://localhost:4179`, both from
`frontend/`. If the window's layout changed, the script stops when the
bottom edge would cut a row. Update the alt text in
`docs/MARKETING_COPY.md` §11 and `index.html` if what the card shows
changes.

## Do's and Don'ts

### Do
- Use `{colors.primary}` (pine) as the dominant CTA across every
  surface — reserve it, don't spread it
- Use the garden tag palette (sage/clay/dusty-blue/gold/plum/bark) for
  anything categorical (families, tags) — never pine, so a tag is
  never mistaken for a call to action
- Apply `{rounded.md}` to buttons/inputs, `{rounded.lg}` to cards
- Use Fraunces only for page-title-tier headings; Inter everywhere else
- Add a `Tooltip` to every icon-only button, in addition to its
  `aria-label`
- Respect `prefers-reduced-motion` on any deliberate animation

### Don't
- Don't use pine for body text, large background fills, or anything
  categorical (that's what the garden palette is for)
- Don't use pill-shaped buttons — Caretree's geometry is rectangular
- Don't mix link-blue with pine — one navigates, one acts
- Don't introduce a third typeface beyond Fraunces + Inter
- Don't add scattered hover/entrance animation on every card — the
  marketing hero's vignette, the group chat that turns into a list
  (`sound-familiar`), each product visual's single scroll-triggered
  entrance (`ScrollReveal`, or a chart's marks growing from their
  baseline), and the FAQ row expanding (`faq-accordion`) are the only
  four motion patterns on the marketing page, and headings and body text
  next to any of them never animate in

## Responsive Behavior

### Breakpoints
| Name | Width | Key Changes |
|---|---|---|
| Mobile | < 600px | Single column. Navigation as on tablet. |
| Tablet | 600 – 899px | 2-column feature/stat grids. The app's sidebar becomes a bottom tab bar, and the marketing header's links move into a menu panel. |
| Desktop | ≥ 900px | Full multi-column layouts; inline nav. |

### Touch Targets
- Buttons render at 40–44px effective height.
- Form inputs render at 44px height.

### Collapsing Strategy
- **App nav**: a left sidebar (expanded or icon-rail) on `md`+, a fixed
  bottom tab bar + "More" sheet below — one shared nav config
  (`components/nav/navConfig.ts`), rendered three ways (sidebar, bottom
  tabs, More sheet).
- **Marketing header**: below `md` the section links and Log in move
  into a panel under the bar, opened by a menu button; the logo and the
  primary CTA stay. Four links and two buttons don't fit at 390px, and a
  link row that scrolls sideways hides some of its options. Below 360px
  "Go to Dashboard" drops to 8px side padding so the menu button stays
  on screen.
- **Marketing hero**: below `md` the app window moves under the text. The
  headline is 56px on tablets and 40px on phones, where the CTAs also
  stack at full width. In the app window, long task titles and
  descriptions wrap onto more lines; they are never cut off. Below 360px
  its padding tightens and the shares lose their avatars.
- **Product tour**: below `md` each feature is its text and then its
  visual, in one column. The visuals keep their text size and grow taller
  instead: rows wrap, and objects that were side by side stack.
- **Contribution chart**: below `sm` the two measures stack under the
  sibling's name, each with its own label. Both start at the name's left
  edge in every row, so they still line up down the page.
- **Feature/stat grids**: multi-column desktop → 1–2 column mobile.

## Brand Voice

**Tagline:** *So no one sibling carries it all.*

Five options were considered: "For siblings sharing the care" (direct
but flat), "One place for your family to care for your parent"
(descriptive but generic-SaaS shaped), "The group chat, but it actually
works" (a strong callback to the marketing hero's own hook, kept as a
candidate subhead rather than the tagline), "Caring for a parent,
coordinated" (too abstract — "coordinated" is the kind of word a
caregiving sibling never actually says), and the chosen line. It won
because it's specific to *sibling* caregiving rather than "family
organizing" in the abstract, and it names Caretree's one genuinely
differentiated feature (the contribution/fairness story) instead of a
generic promise — a recruiter or a sibling reads it and knows exactly
which problem this solves.

**Tone:** warm, plain-spoken, calm under stress. Never cutesy about
illness or aging — no exclamation points about medication reminders, no
"your loved one," no forced cheerfulness over something that is often
genuinely hard. Caretree is a tool a stressed adult reaches for at 11pm,
not a lifestyle brand.

**Vocabulary:** "your family," "your parent," "siblings." Never "users,"
"patients," "caregivers' network," or "loved one" (too vague to be
useful — this product always knows the actual relation: parent, mother,
father). Say the specific thing, the way the family itself would say it.

**Do / Don't:**

| Don't | Do | Why |
|---|---|---|
| "Streamline your caregiving workflow." | "Know who's doing what for Mom this week." | Names the actual moment instead of an abstract "workflow." |
| "Our platform empowers caregivers." | "One place for your family to keep track, together." | No "platform," no "empowers" — say what it is and who it's for. |
| "Add a loved one." | "Add a parent." | Say the specific relation the product actually tracks. |
| "Oops! Something went wrong." | "That didn't save. Try again." | Calm under stress — no forced cheer around a failure. |
| "Congrats! You're all caught up! 🎉" | "Nothing needs you right now." | A reward moment that's quiet and earned, not a confetti pop. |

## Iteration Guide

1. Focus on ONE component at a time.
2. Reference component names and tokens directly.
3. Add new variants as separate `components:` entries.
4. Default to `{typography.body-md}` for body text.
5. Keep `{colors.primary}` (pine) reserved for the dominant action —
   distinct from `{colors.link-blue}` for inline links and the garden
   palette for anything categorical.
6. Use `{rounded.md}` for buttons/inputs (rectangles), `{rounded.lg}`
   for cards, `{rounded.full}` for avatars/pill badges only.

## Known Gaps

- Light mode now exists (see "Light theme" above) via a toggle that
  persists to `localStorage` and defaults to the OS preference. The
  toggle's stored choice isn't visible to `index.html`'s pre-paint
  inline style, which only reads the OS media query — a user whose
  stored choice disagrees with their OS can see a brief flash on
  reload, before React mounts and corrects it.
- Garden palette is six entries and cycles beyond that; a seventh-plus
  family reuses an earlier hue.

---

# App UX Patterns (Caretree)

Everything above this line is Caretree's own design-token system.
Everything below documents interaction patterns adopted in the
authenticated app itself — MUI v9 + Emotion, built on top of the
tokens above. These aren't visual tokens; they're reusable UX
conventions every new page/feature should follow.

**Why these exist:** a UI-robustness pass (Oct 2026) found the app had
functioning CRUD everywhere but none of the connective tissue that makes
an app feel trustworthy — no confirmation before destructive actions, no
feedback after an action succeeded, bare "No X yet" text instead of real
empty states, and no indication of what a brand-new user should do first.
The patterns below fix each of those, as small shared components rather
than one-off page code, so the next page gets them for free.

### Destructive-action confirmation (`useConfirm` + `ConfirmDialog`)

Every delete/remove action in the app (parent, task, expense, document,
family member) goes through this pair instead of firing immediately on
click.

- `hooks/useConfirm.ts` — holds the pending confirmation as state
  (`title`, `message`, `confirmLabel`, `destructive`, `onConfirm`), with
  `confirm(opts)` to open it and `handleConfirm()`/`close()` to resolve it.
- `components/ConfirmDialog.tsx` — a MUI `Dialog` rendered from that
  state. `destructive` switches the confirm button to `color="error"`.

Usage pattern (identical across every page that has a delete):
```tsx
const { state: confirmState, confirm, close: closeConfirm, handleConfirm } = useConfirm();

function confirmDelete(item) {
  confirm({
    title: "Delete X?",
    message: `Delete "${item.name}"? This can't be undone.`,
    confirmLabel: "Delete",
    destructive: true,
    onConfirm: () => handleDelete(item.id),
  });
}
```

**Typed-email variant (account deletion only,
`components/settings/DeleteAccountDialog.tsx`).** Deleting your own account
is the one delete nothing can bring back, so it asks for more than a click.
Settings' Account card opens it from an outlined `color="error"` "Delete
account" button (the theme's outlined override keeps error text and border
for that colour). The dialog is a `FormDialog` with `destructive` (error
contained save button, labelled "Delete account", "Deleting…" with a 16px
spinner while busy). Its body is a short list of what happens to your
families, then "Type your email to confirm" (the account email under it as
helper text; the button stays disabled until it matches, ignoring case) and,
for accounts with a password, a "Current password" `PasswordField`. A wrong
password shows on that field. A sole-owner block (409) shows the server's
message in a `warning` `Alert` with a "Go to Family" link; anything else
goes in an `Alert` too. Keep this variant for account deletion: every other
delete uses `ConfirmDialog`.

The dialog message should say what actually happens — e.g. removing a
parent explains that tasks/expenses/documents become general rather than
being deleted, instead of leaving the user to guess.

### Toast feedback (`NotificationContext` / `useNotify`)

A single `Snackbar` mounted once in `NotificationProvider` (wraps the app
in `main.tsx`, outside `AuthProvider`). `useNotify()` returns `notify(message, severity?)`
— default severity `"success"`. Every create/update/delete calls `notify(...)`
after the API call resolves, e.g. `notify("Task created.")`,
`notify("Nice work — task marked done.")`. Keep messages short, active
voice, and specific to what happened (not "Success!").

### Empty states (`components/EmptyState.tsx`)

Replaces bare "No X yet" text anywhere a list can be empty. Props: `icon`,
`title`, `description`, optional `actionLabel` + `onAction` for a CTA
button. Used both for "no family yet" (page-level, with a CTA back to
`/family`) and "no parents/tasks/documents yet within this family"
(section-level, pointing at the create form already on the page).

### Loading skeletons (`components/Skeleton*`)

Replaces a bare full-page `CircularProgress` anywhere a page's first
render waits on data — every page in the app now gates on a skeleton
that mirrors its own real layout rather than a generic spinner.
Four general-purpose primitives, reused across several pages:
`SkeletonFamilyBlock` (a `FamilySection`-shaped header + stat grid, for
Dashboard), `SkeletonTaskRow` (a task-list row, reused as a stand-in for
expense rows and family-member rows where the fidelity gap is
acceptable), `SkeletonDocumentCard` (a document-list row), and
`SkeletonStatTile`. Four page-specific primitives, for layouts none of
those four fit: `SkeletonCalendarGrid` (the month grid), `SkeletonParentRow`
(a Parents/Family member row — no leading avatar, unlike
`SkeletonTaskRow`), `SkeletonSettingsForm`, and `SkeletonEmergencyCard`.
Every one reads `hooks/usePrefersReducedMotion.ts` and sets MUI's
`Skeleton` `animation` prop to `"wave"` normally, `false` under reduced
motion — one of the two named exceptions to "nothing loops" in the
Motion section above, since a shimmer sweep is one-way per cycle and
still freezes to a static panel rather than looping indefinitely when
reduced motion is on.
Where a page already knows its real item count before the rest of its
data loads (Dashboard knows `families.length` via `useFamilies()` well
before its per-family stats resolve), the skeleton renders that many
repeats; where it doesn't (most per-family list pages), it falls back to
a fixed, representative count (currently 2) rather than guessing.

**Route fallback** (`components/RouteFallback.tsx`): every route but the
marketing page is code-split, and while a route's chunk downloads the
screen shows just `background.default` with `aria-busy` — no spinner, text
or shimmer, since it's usually up for a moment at most. The `"page"`
variant fills the viewport (first load of a route); `"content"` fills only
the app shell's content area, inside `Layout`'s keyed route fade, so the
sidebar and tab bar never blank. Layout preloads every app page when the
browser goes idle, so in-app navigation doesn't normally reach it. The
skeletons above take over once the page's code is in and it waits on data.
If the code never arrives, `components/RouteErrorBoundary.tsx` (same two
variants) says "This page didn't load." and "Try reloading, and check your
connection if that doesn't help." above a contained "Reload" button. It
also catches a page that throws while rendering, so the line has to be true
of both. The content variant keeps the sidebar and tab bar, so any other
nav item still works, and moving to another page clears it. Before showing
any of that, it reloads the page to pick up a new build, since a redeploy
that replaced the chunk is the usual cause (`utils/reloadForNewBuild.ts`).
That happens only for a route's own code, when the visitor is waiting on it,
and never while they're offline: at most once a minute, and once for the
same failure of the same build. Anything inside a page, like the marketing
page's visuals, uses its own fallback and never reloads.

**Signing in** (`/login`, `/signup`, and the demo buttons): the app's code is
fetched in the background once `/login` or `/signup` has loaded, Google's
button script included, and gone idle, or as soon as a demo button is
pressed. If it still isn't in when the
session is ready, the page stays as it was with its button still busy
("Logging in…", "Creating account…", "Setting up your sample family…") until
the app appears. The submit button shows a 16px `CircularProgress` beside
its busy label. It goes back to idle only if signing in fails.

### Family color + avatar (`utils/familyColor.ts`, `components/FamilyAvatar.tsx`)

Each family gets a stable color from the six-entry "garden" palette
(sage, clay, dusty blue, gold, plum, bark), assigned by array index via
`familyColorMap(families)`. Already used to tint `FamilySection` headers;
`FamilyAvatar` renders a colored initial-letter `Avatar` using the same
color so a family is recognizable by color across Dashboard, Family,
Parents, Tasks, Expenses, and Documents without re-reading its name.

A person's own avatar (sidebar user menu, More sheet, Settings) uses
`utils/gardenHue.ts`'s `userColor(user, mode)` (kept apart from
`familyColor.ts`, which the marketing page loads): the hue in
`users.avatar_color` when they picked one, else a stable hue hashed from
their id. `GARDEN_HUES` lists the six
hues in palette order with their display names. Settings › Profile picks
the override with a `role="radiogroup"` ("Avatar color") of six 36px
circular swatches in the hue's `border` tone: `role="radio"` with
`aria-checked` and the display name as `aria-label`, one tab stop (roving
`tabindex`; arrows move the choice and wrap, Home/End jump), a check on
the chosen one, and the global focus ring at a 3px offset. A live 56px
avatar beside the name shows the result before saving. Until someone picks a
different hue, nothing is stored and the hashed default stays in charge.

Initials and checks on a `border` tone take `onTone(mode)`: white on the
light palette, the dark ink `{colors.on-primary}` on the dark palette. White
on the dark borders is under 3:1 (2.12:1 on gold); the ink is at least
4.97:1 on all six. (`FamilyAvatar`'s default white initials are a separate
case; its `highContrast` prop is the AA option there.)

### Icon-button tooltips

Every icon-only button (delete, download, attach/remove receipt, show
splits, copy invite code, remove member) is wrapped in a MUI `Tooltip`
with the same text as its `aria-label` — an `aria-label` alone helps
screen readers but gives a sighted mouse user no clue what the icon does
before they click it. A `Tooltip` wrapping a `disabled` `IconButton`
needs a `<span>` in between (MUI won't fire hover/focus listeners on a
disabled child directly).

### Visible focus ring

`theme.ts`'s `MuiCssBaseline` override sets `*:focus-visible` to a 2px
pine outline with a 2px offset app-wide, rather than relying on each
browser's own default focus indicator (which varies in visibility against
the dark canvas). The same override sets `:root`'s `color-scheme` to
`dark` so native form controls and scrollbars render in their dark
variant too.

### Third-party widget theming (`components/GoogleSignInButton.tsx`)

Google's Identity Services button follows the theme: `theme: "outline"` in
light mode and `"filled_black"` in dark. The outline variant is a white box
with a hairline border and dark text, which sits naturally among the light
theme's paper-coloured inputs; on the dark canvas the same white box would
read as a hole punched through to a light page, so dark mode uses
`filled_black`. The button re-renders when the mode changes (the mode is in
its effect's dependencies, and the container is emptied before Google draws
it again). Any future embedded third-party widget should get the same check:
does it have a variant for each mode, and if not, does its default look
acceptable against both `background.default` grounds?

The Identity Services script is not in `index.html`: the button requests
it on mount through `utils/loadGoogleIdentity.ts`, so pages without the
button never contact Google. The container reserves the button's 40px
height so the form doesn't jump when it arrives. Google's button has a fixed
pixel width: the container's own, up to Google's maximum of 400px, so it
never overflows the column on a phone and fills it exactly there. It is
centred in the container, so in the 420px form column its edges sit an even
10px inside the fields'.

### Account-creation consent line (`components/AuthConsentNote.tsx`)

Under "Create account" on the signup page and in the convert-demo
dialog's footer (`FormDialog`'s `footerNote` prop): a line linking to
`/terms` and `/privacy`, each opening in a new tab so neither form
loses what's already typed.

### Auth layout (`components/auth/`)

The four auth pages, `/login`, `/signup`, `/forgot-password` and
`/reset-password`, share `AuthLayout` (`title`, optional `subtitle`,
`children`) on the `background.default` ground. From `md` up it is a
two-column grid: `AuthBrandPanel` on the left at `5fr`, full viewport height
and sticky, and the form column on the right at `7fr`, the form vertically
centred at a 420px max width. The `h1` is the page title (`h4`, Fraunces),
the subtitle `body2` in `text.secondary`, and the form starts 32px below. A
`ThemeToggleButton` sits at the form column's top right. Below `md` there is
no panel: the logo (a link to `/`) is centred above the form with 32px top
padding, the side gutters are 16px, and nothing scrolls sideways. The panel
is unmounted there (`useMediaQuery`), not just hidden, so its rotation timer
doesn't run on phones. On `md`+ the panel carries the logo, so the form
column doesn't repeat it.

**Brand panel.** `background.paper` with a `divider` right border; the
marketing hero's `ClayGlow` and `PreviewBackdrop` (pine glow and contour
lines) behind the moment, the logo wordmark top left, and `GardenHills`
anchored to the bottom edge. The moment is centred between the logo and the
visible hills: its area runs 64px into the top of the hills' box, which is
open sky. The hills' paper front hill meets the panel's own
ground with no line, as on the marketing page's final CTA. Only motion-free
marketing pieces are imported (`GardenHills`, `HeroBackdrop`,
`marketingPalette`, `visuallyHidden`), so the auth pages never load
framer-motion or `motionFeatures.ts`.

**Moments** (`authMoments.ts`): five short lines in Fraunces 500, 28px at
`md` and 32px from `lg`, line height 1.3, 440px measure, `text-wrap:
balance`. The rules for writing one:
- first person and unattributed, never presented as a quote from a real
  person: no names, photos, star ratings or quotation marks;
- it describes only what Caretree does today, checked against the
  claimable list in `docs/MARKETING_COPY.md` (and nothing from its "not
  claimable yet" list);
- it names a specific relation and moment (Mom's prescriptions, Dad's
  insurance card at the ER), in Brand Voice.

A new line every 7 seconds, crossfading (Motion, above). Rotation pauses
while the pointer (mouse only) is over the panel, while keyboard focus is
inside it, and while the tab is hidden. A 36px pause/play `IconButton` with a
tooltip ("Pause moments" / "Play moments") sits at the bottom left, over
the front hill. Under `prefers-reduced-motion: reduce` there's no rotation
and no button, and the first moment shows. The moments are `aria-hidden`;
one visually hidden sentence says what Caretree is instead, so a screen
reader hears it once rather than on every change.

**Forms.** Email and password use validate-on-blur (`useBlurValidation`).
Login has "Forgot password?" right-aligned directly under the password
field; signup stacks first and last name below `sm` and puts them in a row
from `sm`, and shows the strength meter (with the email) under the password.
Server errors come from `friendlyAuthError` in an `Alert` at the top of the
form, `warning` for a rate limit and `error` otherwise; signup's "account
already exists" adds a "Log in instead" link. Under the form: the switch
link ("Don't have an account? Sign up" / "Already have an account? Log
in"), then, only for a visitor with no session, a quiet "Try the demo
instead" text link (`body2`, `text.secondary`).

### Per-page titles and meta (`hooks/useDocumentMeta.ts`)

`Layout.tsx` sets `document.title` to `"<current nav item> · Caretree"`
in an effect keyed on `location.pathname`, matched against its own
`navItems` array — one list drives both the nav links and the title, so
there's nothing to keep in sync by hand. Pages outside `Layout` (Login,
Signup, Forgot and Reset password, and the public marketing pages) use
`useDocumentMeta({ title,
description })` instead, each page passing its own strings from
`docs/MARKETING_COPY.md` §11 right at the call. It sets the tab to
`"<title> · Caretree"` (plain "Caretree" with no title — `MarketingPage.tsx`
calls it this way, so arriving at `/` from another page resets the tab), and
rewrites the description, canonical link, `og:url`, and og/twitter title and
description to match, with the canonical and `og:url` built from
`VITE_SITE_URL` plus the current path, in lowercase and without a trailing
slash, because the router also answers to `/About` and `/about/`.

Those tags live statically in `index.html`, carrying the `/` values, because
crawlers and link unfurlers don't run JavaScript. The hook edits them in
place rather than rendering React 19 `<title>`/`<meta>` (which would add a
second copy beside the static ones) and, when a page unmounts, restores the
`index.html` values it captured at load, so app routes show the site-wide
ones. `VITE_SITE_URL` is normalized in `vite.config.ts`, which falls back to
`http://localhost:4173` with a warning when it's unset.

`useNoindex()` (`hooks/useNoindex.ts`) adds `<meta name="robots"
content="noindex">` while the page is mounted and removes it on unmount, only
if the hook added it. Pages that carry a token or an email link, Forgot and
Reset password, call it beside `useDocumentMeta`. It's a hook of its own so
`/`, which loads `useDocumentMeta`, doesn't carry it.

`index.html` has two `theme-color` tags, one per OS setting, which color a
phone browser's bar before React runs. `main.tsx` then sets both to
`{colors.surface}` of the mode in use, and again on every toggle, so the bar
matches the page for someone whose choice differs from their OS.

### Responsive nav (`components/Layout.tsx`, `components/Sidebar.tsx`, `components/MobileTabBar.tsx`, `components/MoreSheet.tsx`)

A sidebar app shell (Linear/Notion-style), not the original top app bar.
One shared config, `components/nav/navConfig.ts`, drives every rendering
— `navSections` (desktop), `mobileTabs` (the 4 bottom-bar destinations),
`moreItems` (everything else), and `allNavItems` (the flattened list the
tab-title effect below still reads).

**Desktop (`md` and up)** — `components/Sidebar.tsx`, a permanent left
`Drawer`. Logo at top (`variant="full"` expanded, `variant="mark"`
collapsed, linking to `/app`), a collapse toggle (chevron `IconButton`,
`aria-label` + `Tooltip`), then two button rows: **Search** (opens the
global command palette — see "Command palette" below — with a `⌘K`
`Chip` hint shown when expanded) and **"+ New"** (opens a `Menu` with
Task/Expense/Document/Parent, each calling `openCreate` — see "Quick
add" below); both collapse to a centered icon-only button on the icon
rail. Then the nav grouped into 3 sections — "Overview" (Dashboard, Calendar), "Care" (Parents,
Tasks, Expenses, Documents), "Family" (Family, Settings) — and
`components/SidebarUserMenu.tsx` pinned to the bottom. Collapsed to a
72px icon rail (from 240px expanded), state persisted to `localStorage`
(`caretree-sidebar-collapsed`, same try/catch-guarded lazy-initializer
pattern as `context/ThemeModeContext.tsx`); every item gets a `Tooltip`
with its label when collapsed, since the text disappears. The active
item shows a 4px left bar in `{colors.primary}` plus a
`{colors.primary-tint}` background and a pine-colored icon — the label
text itself stays `{colors.ink}` at weight 600 rather than pine, so the
"pine is never body text" rule (see "Don't" above) never has to make an
exception; contrast is carried entirely by the existing ink-on-surface
guarantee instead of a new pine-on-tint text pairing. Tasks additionally
carries a small overdue-count `Badge`, fed by `hooks/useOverdueTaskCount.ts`.

**`SidebarUserMenu`** — avatar (colored initials; the color comes from
`utils/gardenHue.ts`'s `userColor(user, mode)`, a hash into the same
garden palette `familyColorMap` uses for families, since a single user
has no natural list position to key off), name, email (both hidden on
the collapsed rail, avatar only), opening a `Menu` with the theme
toggle, Settings, and Log out — replacing the old top bar's standalone
theme-toggle and Log out buttons.

**Mobile (below `md`)** — `components/MobileTabBar.tsx`, a fixed
`BottomNavigation` with `mobileTabs`' 4 entries (Dashboard, Tasks,
Calendar, Expenses — the screens a sibling actually opens day to day:
what needs me now, today's actions, upcoming appointments, money owed/
owing) plus a 5th "More" entry. `env(safe-area-inset-bottom)` padding
(the viewport meta tag carries `viewport-fit=cover` for this). Fully
replaces the old hamburger `Drawer` — there's no separate mobile menu
button anymore. "More" opens `components/MoreSheet.tsx`, a bottom
`Drawer` listing `moreItems` (Parents, Documents, Family, Settings)
plus the same theme-toggle/Log out pair `SidebarUserMenu` carries on
desktop — mobile's only home for those two actions.

**Overdue badge data source** — `hooks/useOverdueTaskCount.ts` reuses
the family list `context/FamilyContext.tsx`'s `useFamilies()` already
fetched (no duplicate families call) but still issues one
`tasksApi.list()` per family, once when `Layout` mounts (it doesn't
remount on in-app navigation, so this is a one-time cost per session,
not a new per-navigation waterfall). This is the same per-family-call
shape the Phase 0 audit flagged on the dashboard; a real fix is the
aggregated dashboard endpoint from a later phase, and this badge should
move onto it once that lands.

**Tab title effect** — unchanged in spirit: an effect in `Layout.tsx`
keyed on `location.pathname`, matched against `navConfig.ts`'s
`allNavItems` (previously a private array local to `Layout.tsx`), sets
`document.title` to `"<Page> · Caretree"`.

**`Sidebar`'s `topOffset` prop** — MUI's permanent `Drawer` renders its
`Paper` with `position: fixed; top: 0; height: 100%` regardless of where
the `Drawer` sits in the surrounding flex layout, so it pins to the
literal viewport top rather than to its flex container's start. Demo
mode's `DemoBanner` (see "Demo mode chrome" below) sits above the
sidebar/content row and needs the sidebar to start below it instead of
fighting it for that strip, so `Layout.tsx` measures the banner's
rendered height with a `ResizeObserver` and passes it down as
`topOffset`; `Sidebar` applies it to its Paper's `top`/`height`. Defaults
to `0` (full-height, viewport-pinned — the original behavior) when
nothing sits above it, so this costs nothing for a non-demo user.

### Demo mode chrome (`DemoBanner.tsx`, `demo-tour/`, `data-tour` anchors)

Three conventions introduced for the time-limited demo account, each
reusable the next time the app needs similar app-wide chrome.

**Persistent non-dismissible banner (`components/DemoBanner.tsx`)** — a
full-width strip rendered by `Layout.tsx` above the sidebar/content row,
shown only while `user.is_demo` (renders `null` otherwise, so it costs a
non-demo user nothing). `role="status"`, `warning`-tinted (a light alpha
wash over the page background, not `error` red — this isn't a problem to
react to), and deliberately has no close affordance: it goes away only
when the account is converted or the demo expires, never from the user
dismissing it. Use this pattern for any future "the user needs to keep
seeing this on every page" message — never add a dismiss button to it,
or it stops doing its job.

**Guided-tour overlay (`components/demo-tour/`)** — a one-time spotlight
tour (`DemoTour.tsx`, gated on `user.is_demo` and a `localStorage` "seen"
flag) that highlights one `data-tour` anchor per step with a callout
beside it. The spotlight is a transparent `Box` whose huge `boxShadow`
spread (`0 0 0 9999px <scrim>`) dims everything except a cutout over the
target — deliberately not an MUI `Modal`/`Backdrop`, so the underlying
page has `pointerEvents` intact and stays genuinely usable while the
tour is up (the step that asks the visitor to use the real status
dropdown depends on this). Both the spotlight and its callout render at
`theme.zIndex.modal - 2` / `- 1`, one band below MUI's own modal
z-index — low enough that a real dialog (e.g. a create dialog opened
mid-tour) still stacks above the tour, high enough to sit above ordinary
page content. Reach for this pattern instead of a `Modal`-based walkthrough
whenever the tour needs the page to stay interactive underneath it.

**`data-tour` anchor convention** — a `data-tour="<name>"` attribute is
the only contract between a tour step (`demo-tour/tourSteps.ts`) and the
page it points at; `useTourTarget.ts` finds it with
`[data-tour="<name>"]`. Anchors live on ordinary page elements —
`Sidebar.tsx` (`command-palette`), `DashboardPage.tsx` (`priorities`),
`TasksPage.tsx` (`complete-task`), `ExpensesPage.tsx`
(`expense-balances`), `EmergencyCardPage.tsx` (`emergency-card`). Adding
a new tour step means adding one new `data-tour` attribute, not touching
the tour's own code. The one rule worth preserving: a name must resolve
to **at most one** rendered anchor at a time — `TasksPage.tsx` tracks
"the first not-yet-done task in render order" with a closure flag and
only puts `data-tour="complete-task"` on that one row, specifically so a
list render never produces a duplicate anchor for the tour to land on
ambiguously.

### Quick add (`context/QuickAddContext.tsx`, `components/create/`)

`QuickAddContext` is state-only — `active: { kind, options } | null`
plus `openCreate(kind, options?)` / `closeCreate()` — and renders no
dialog UI itself. `components/create/CreateDialogs.tsx` is the single
mount point for all four create dialogs (Task/Expense/Document/Parent),
rendered once from `Layout.tsx` alongside `CommandPalette` and
`ShortcutsSheet`: it reads `active` and renders only the matching
dialog, each wired to `hooks/useFamilyRoster.ts`'s cross-family
parent/member roster and an `onCreated` that calls
`emitResourceCreated(kind)` then `closeCreate()`.

Every trigger — a page's own "+ Add X" button, the Sidebar's "+ New"
menu and `MobileTabBar`'s FAB menu (both via `components/create/QuickAddMenu.tsx`),
the command palette's four create actions, and the `n` shortcut — calls
`openCreate(kind, {})`, deliberately omitting `familyId`. This is
deliberate, not a missed feature: no page in the app is actually scoped
to a single family (every resource page shows all the user's families
side by side in `FamilySection` blocks), so "default to the family
whose page they're on" has no real referent. Every trigger therefore
omits `familyId`; the dialog falls back to `writableFamilies[0]` or
shows a picker if there's more than one — identical to each page's own
pre-dialog logic.

`context/resourceEvents.ts` is the refresh mechanism: a module-level
`EventTarget` (`emitResourceCreated` / `useOnResourceCreated`), not a
React context, since publishers (`CreateDialogs`, wherever it's
mounted) and subscribers (a page's own `load()`, the sidebar's overdue
badge) share no ancestor/descendant relationship. It lets any mounted
page or widget react to "a resource was just created somewhere" without
a full reload — including a resource created from a page other than
its own.

### Command palette (`components/command-palette/`)

Three result groups — Pages (every `navConfig.ts` destination), Actions
(the four creates, "Settle up," "Invite sibling," "Toggle theme," from
`paletteData.ts`), Recent (see below, from `useRecentItems.ts`) —
always rendered Pages → Actions → Recent, a fixed order that never
interleaves regardless of match score; a high-scoring Recent row still
renders below a weak Page match. Keyboard navigation ignores the
grouping: it runs over one flattened list of every visible row.

Matching (`utils/search.ts`'s `fuzzyScore`): a contiguous substring hit
scores highest (`1000 - matchIndex`, clamped), so an earlier match wins.
Failing that, it falls back to an in-order subsequence match (e.g. "nd"
finds "New document"), rewarding runs of consecutive characters over
scattered ones. A true non-match returns `null`, not a low score, so
the row is dropped from the group entirely rather than ranked last.

Keyboard model: `ArrowUp`/`ArrowDown` move one flattened index across
all visible groups and wrap at both ends (arrowing off the last Page
lands on the first Action); `Enter` activates the highlighted row;
`Escape` closes the palette and restores focus to whatever had it when
the palette opened (captured via `document.activeElement` on open).

"Settle up" and "Invite sibling" are navigate actions (to `/expenses`
and `/family` respectively), not inline actions, because there's no
dedicated settle-up flow or standalone invite form to launch directly —
both already live embedded in their resource pages.

The Recent group filters activity entries to a deliberately narrow verb
set — `task.created`, `document.uploaded`, `parent.created` only —
explicitly excluding `expense.created` and `task.completed`, since
"recent" here means recently *added*, not recently *touched*.

### Keyboard shortcuts (`hooks/useGlobalShortcuts.ts`, `components/ShortcutsSheet.tsx`)

One `window` keydown listener, installed by `useGlobalShortcuts` and
called once from `Layout.tsx`. `g` then a second letter within 600ms navigates (pressing `g` again restarts the
window, so `g g d` still works; any other key clears it immediately);
`n` opens the new-task dialog; `/` and `⌘K`/`Ctrl+K` toggle the command
palette; `?` opens `ShortcutsSheet`, the static reference for this
table:

| Destination / action | Shortcut |
|---|---|
| Dashboard | `G` then `D` |
| Calendar | `G` then `C` |
| Parents | `G` then `P` |
| Tasks | `G` then `T` |
| Expenses | `G` then `E` |
| Documents | `G` then `O` |
| Family | `G` then `F` |
| New task | `N` |
| Open command palette | `/` or `⌘K` |
| Show this sheet | `?` |

Settings has no `g`-chord — 7 letters for 7 of the 8 nav destinations —
and Documents uses `O` rather than `D` since `D` is already Dashboard.

Shortcuts never fire while focus is inside an `<input>`/`<textarea>`/
`<select>`, a `contentEditable` element, or inside any open dialog/menu/
listbox/combobox (`element.closest('[role="dialog"], [role="menu"],
[role="listbox"], [role="combobox"]')`) — so typing a literal `g`, `n`,
`?`, or `/` into any text field, including inside a create dialog, the
palette's own search box, or this sheet, never triggers a shortcut. The
one deliberate exception: `⌘K`/`Ctrl+K` is checked first, unconditionally,
before that suppression check, because it's a modifier-chorded combo
that can't collide with normal typing — it needs to toggle the palette
even while focus is inside the palette's own search field.
`ShortcutsSheet` relies on the suppression check in the other direction
too: it `autoFocus`es its close button on open so `document.activeElement`
sits inside its own `role="dialog"` element, which is what makes the
`.closest()` check above match and suppress `g`/`n`/`?` while the sheet
is open.

### Getting-started checklist (Dashboard)

A family counts as "fresh" when `parents === 0 && openTasks === 0 &&
documents === 0`. A fresh family's `FamilyDashboardBlock` renders a
3-item checklist (Add a parent → `/parents`, Invite a sibling → `/family`,
Create your first task → `/tasks`) instead of the usual stat tiles, each
item a `RouterLink` with a `RadioButtonUnchecked` icon. Once any of those
three signals is non-zero, the block switches permanently to the stat-tile
view for that family. This is the direct answer to "users should know
where and how to start" — the next action is a literal, clickable item on
the page they land on, not something inferred from empty tabs.

### Zero-state onboarding (Dashboard, no families)

A user with no families at all sees a welcome hero on `/dashboard` with
the create-family and join-family forms inlined directly (not a link to
`/family`) — removes a navigation click for the single most important
first action a new user takes. The same two forms also still live on
`/family` for later use (inviting more families, etc.); the Dashboard
copy is intentional duplication to shorten the very first flow, not a
refactor target.

### 404 page (`pages/NotFoundPage.tsx`)

Simple "404 / That page doesn't exist." + a "Back to Dashboard" button,
rendered inside the normal authenticated `Layout` (nav bar stays usable)
via a catch-all `<Route path="*">` as the last route.

### Public marketing page (`pages/MarketingPage.tsx`)

Lives at `/`, outside `ProtectedRoute` and outside the authenticated
`Layout` — wrapped instead in `components/marketing/MarketingLayout.tsx`,
the shared header-plus-footer shell every public marketing page uses
(`/`, `/about`, `/privacy`, `/terms`), not the app nav bar.
Deliberately built on the same MUI + this spec's tokens as
the authenticated app, not a separate visual system: this app's own
garden tag palette *is* the product's visual identity, so the sign-up
moment shouldn't feel like landing in a different product. The page and
its hero share `components/marketing/marketingPalette.ts`, which repeats
the values of `utils/familyColor.ts`'s `DARK_PALETTE`/`LIGHT_PALETTE` because here each hue is
tied to a feature, not to a family. Content follows the
`frontend-design` skill's anti-generic-tell checklist: every section
names a specific, recognizable caregiving moment instead of an abstract
feature label, each one mapping to an actually-shipped feature; the
"how it works" steps are numbered because they're a genuine sequence.
The primary CTA is `useAuth()`-aware — "Sign up free" when
logged out, "Go to Dashboard" when already signed in — in the header
and every CTA button on the page, not just once. `MarketingPage.tsx`
decides this once and passes it down. A stored session token counts as
signed in even when auth settles without a user: that means the server
couldn't be reached, and the session may still be good. An expired token
is cleared before auth settles. Only the hero and the final CTA lead with
something else (below).

**Loading**: the header, hero and footer are in the entry chunk. The
sections between them are one more chunk (`MarketingSections.tsx`),
requested as soon as the hero has painted, not on scroll, so section links,
Tab and find-in-page reach all of it. Until it arrives, a placeholder in
`MarketingPage.tsx` holds the sections' height, so a
reload part way down can keep its place, and shows whatever of the first
section can be above the fold: its paper band, and under reduced motion its
heading too. If the top of that section changes, or the page gets longer,
update the placeholder. If the chunk fails for good, the route error message
takes its place, saying "The rest of this page didn't load."

**Hero** (`components/marketing/MarketingHero.tsx`; backdrop and app
window under "Cards & Containers", mobile layout under "Collapsing
Strategy"):
- Signed out, "Try the live demo" is the contained button and "Sign up
  free" the outlined one, because the demo asks for nothing. Log in stays
  in the header. Signed in, "Go to Dashboard" is the only button:
  starting a demo would replace the visitor's session.
- The headline and subhead are in the first render and never fade in.
- While `useAuth().loading` is true, the buttons and the line under them
  keep their space but are hidden, so the app window doesn't move once
  auth settles.
- The demo button is sized to the label it shows, so it grows while
  loading. While loading it looks disabled and ignores clicks, but uses
  `aria-disabled`, because `disabled` would drop keyboard focus. The
  label is `{colors.ink}`, not the disabled grey, because it's still
  worth reading.

**Sound familiar?** (`components/marketing/SoundFamiliar.tsx`; the chat,
the list and the change between them under "Cards & Containers"):
- A paper band right after the hero, with nothing but its heading, one
  line and the chat. No sentence explains what the chat turns into.
- The sticky stage needs every ancestor to stay out of the way: no
  `overflow` but `visible` or `clip`.

**Product tour** (`components/marketing/ProductTour.tsx`, `#features`;
the visuals are `tour-visual` under "Cards & Containers"):
- Four features on the page's own ground: Tasks, Expenses, Documents,
  Activity. Each has a headline, a paragraph and two bullets beside its
  visual, which gets 7 of 12 columns. The sides swap from one feature to
  the next. In the DOM, and so for a screen reader, the text always comes
  first.
- A 40px tile with the feature's icon in its garden pair sits over each
  headline, and the bullets take the same hue. That's all the colour the
  text side has.
- Only the visuals come in on scroll (`scroll-reveal`), and each loads
  when it's near (`lazy-visual`).

**Demo CTA break** (`components/marketing/DemoBreak.tsx`; `demo-break`
under "Cards & Containers"): a second, quieter invitation to the demo,
right after the tour. A paper band between hairlines, but noticeably more
compact than the page's other paper sections, and with no illustration —
a pause, not a stage, and deliberately quieter than the final CTA at the
bottom of the page. Heading and body left-aligned, the
shared `DemoButton` at the right from `md`, stacked full-width below that
on phones (plain flex-column stretch, the same way the hero's own CTAs
stack full-width). Rendered only when signed out: every word of its copy
is about the demo, which a signed-in visitor is never offered.

**Fairness spotlight** (`components/marketing/FairnessSpotlight.tsx`; the
chart is `contribution-chart` under "Cards & Containers"): the calmest
section on the page, on its own ground, with more space above and below
than its neighbours (128px from `md`, 80px below).
- The heading, then two paragraphs, side by side from `md`, then the
  chart across the full width. The second paragraph and the money
  baseline share a left edge.
- The text is in the first render and never moves. Only the chart loads
  when it's near.
- The page says nobody is singled out, so nothing in the section
  comments on a sibling's share.

**How it works** (`components/marketing/HowItWorks.tsx`, `#how-it-works`;
the gutter/hairline pattern is `how-it-works` under "Cards &
Containers"): the page's own ground, right after the fairness spotlight. "Getting
started takes minutes" is Fraunces at the same size as the page's other
`h2`s, alone in a narrower left column from `md` (about a third of the
width, top-aligned) while the three steps run as one list beside it —
heading then list, below `md`. An `<ol>` of three steps, each its own
`h3` beside its own numeral in the shared gutter column, baseline-aligned
with that title so the two sit on one line at any width. The numerals
are threaded by one quiet hairline — its length following each step's
own content, including the space before the next one, so it runs through
that gap rather than stopping short of it, never a fixed height —
instead of the filled pine circles and pine gradient a stepper reaches
for by default — pine is for actions, not for marking position in a
list. Each step's own visual sits beside its text from `lg` and below it
otherwise, all three sharing one left edge and width so they read as one
list rather than three equal cards; their heights are free to differ,
and only one of the three (Step 3) gets a full bordered card, the other
two staying quiet, unboxed text. Each step shows something specific from
the Marsh family rather than a generic icon: the invite code at the size
that makes it the step's own hero, the same label FamilyPage's own
invite-code field uses (Step 1); the three Marsh siblings as people
who've joined, an avatar and a first name each, the way FamilyPage's own
member list pairs the two, no code repeated here, sized and spaced to
still fit on one row as narrow as 360px — only below that do they wrap
(Step 2); and a task, an expense, and a document the chat section's own
list never shows, as three compact lines, each with a title short enough
to stay on one line at the visual's usual width. Never an ellipsis: where
a row is too narrow for both, the detail drops to its own line below the
title first, and the title itself wraps rather than being cut off if it
still doesn't fit alone (Step 3). Nothing in a step's visual is
interactive, and each is a labelled `group` rather than hidden outright,
since every one shows a real value (the code, the names, the record's
own title and amount) beyond what the step's own sentence says.

**Privacy & trust** (`components/marketing/PrivacyTrust.tsx`, `#privacy`;
the grid and its hairline cross are `privacy-trust` under "Cards &
Containers"): a paper band right after how it works. Four claims about
data handling, each one backed by its own row in the claim table of
`docs/MARKETING_COPY.md` §4, with no HIPAA, SOC 2 or "encrypted" language
anywhere on the page.

**FAQ** (`components/marketing/Faq.tsx`, `faqData.ts`, `#faq`; the row and
panel pattern is `faq-accordion` under "Cards & Containers"): the page's
own ground, right after privacy and trust. `faqData.ts` is the only
source for the eight questions, each copied from
`docs/MARKETING_COPY.md` §5 — it feeds both the rows and the FAQPage
JSON-LD, so the two can't drift. The privacy answer's "Privacy & trust"
links to `#privacy` as a plain same-page anchor, the way the header's own
section links work on `/`.

**Final CTA** (`components/marketing/FinalCta.tsx`; the layout and the
hills are `final-cta` under "Cards & Containers"): the last section
before the footer. The buttons follow the hero's rules: the demo is
contained and "Sign up free" outlined, and a signed-in visitor sees only
"Go to Dashboard", without the line about setup under it. Pine appears
only on the contained button and in the tree.

**Header** (`components/marketing/MarketingHeader.tsx`; look and states
under "Navigation", mobile layout under "Collapsing Strategy"):
- While `useAuth().loading` is true, Log in and the CTA keep their space
  but are hidden, so a signed-in visitor never sees "Sign up free" turn
  into "Go to Dashboard".
- The mobile panel is opaque `{colors.canvas}`, and the bar matches it
  while the panel is open, even at the top of the page. The panel is a
  disclosure, not a dialog: no focus trap and no scroll lock. It closes
  on a link click, on Escape (focus returns to the button), when keyboard
  focus moves out of the header (so it never covers the focused control),
  and when the window grows past `md`. Its rows are 48px tall.
- The section links are plain `#id` anchors on `/`, so the browser's own
  smooth scroll still runs them. On every other public page they're
  router links to `/#id` instead. Both forms come from the shared
  `sectionLinkProps(id, onHome)` helper (`components/marketing/sectionLink.ts`).
- The header sets `scroll-padding-top` on `html` to its own height, so
  anchor targets and focused controls stop below the bar, and turns on
  smooth scrolling under `prefers-reduced-motion: no-preference`. Don't
  add `scroll-margin-top` to a section, since the two add up. The bar's
  own controls use a negative one to cancel the padding; without it,
  focusing them scrolls the page. `MarketingPage.tsx` scrolls to the
  hash itself when it mounts, because the browser looks for the section
  before React has rendered it.
- The logo links to `/` on every page but `/` itself, named "Caretree,
  home" to screen readers, with a visible focus ring and at least 44px
  of height. Only its height grows to that target. It sits in the same
  spot on `/` and everywhere else.
- The page root uses `overflow-x: clip`; `hidden` would make it a scroll
  container and stop the header from sticking.

**Footer** (`components/marketing/MarketingFooter.tsx`, `siteLinks.ts`;
`footer-region` above): logo and tagline beside three labelled columns from
`md`, each its own `<ul>` inside one `nav aria-label="Footer"`; from `sm`
those three columns run under the logo instead. Below `sm`, Product and
Company sit side by side, and Legal is a full-width row under them with its
heading and links on one line. Every row shares one height, so rows line up
across columns. Try the demo is a real button, not a link, since it starts
the demo rather than navigating, and it's absent once signed in. GitHub and
LinkedIn carry the usual new-tab hint.

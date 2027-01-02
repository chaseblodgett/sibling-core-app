# Phase 5e bundle

## Current numbers (end of the phase)

Same build settings and method as Task 3 below, which has the route split
this builds on.

| `/` | files | raw KiB | gzip KiB |
|---|---|---|---|
| Baseline (f60825a) | 14 | 1030.5 | 325.0 |
| End of Task 3 | 57 | 679.3 | 238.6 |
| **Now, all JS at load** | **31** | **674.7** | **228.7** |
| **Now, needed for the first paint (the entry chunk)** | **1** | **505.6** | **161.8** |
| Now, after scroll | 39 | 696.4 | 238.7 |

App page/layout chunks loaded on `/`: none. 87 JS chunks in all, down from
113. What changed in Task 7:

1. Everything the entry imports statically is one chunk
   (`codeSplitting.groups` with rolldown's `$initial` tag, in
   `vite.config.ts`) instead of 41.
2. The sections between the hero and the footer are a chunk of their own,
   `MarketingSections`, requested after the first paint. So are the hero
   preview and framer's animation features, which used to start before it.

One chunk has a cost: a change to the app's own entry code also changes the
URL of React and MUI, so a returning visitor downloads them again after a
deploy.

JS at load, files over 1 KiB gz:

| file | raw KiB | gzip KiB |
|---|---|---|
| index (entry) | 505.6 | 161.8 |
| multi-value (framer's engine) | 48.2 | 19.0 |
| MarketingSections | 37.8 | 12.8 |
| animations (framer) | 20.2 | 7.3 |
| HeroVignette | 12.7 | 5.3 |
| is-svg-component (framer) | 8.0 | 3.4 |
| SiblingAvatar (and the sample family's data) | 9.1 | 3.3 |
| create-proxy (framer) | 7.3 | 3.2 |
| Avatar | 2.8 | 1.4 |
| ListItem | 3.6 | 1.4 |
| Checkbox | 3.0 | 1.3 |
| SwitchBase | 2.4 | 1.2 |
| 19 more files, 1.0 KiB gz or less each | | |

By package (each chunk's gzip size shared out in proportion, ±1 KiB):

| package | entry chunk | all JS at load |
|---|---|---|
| MUI (material, system, utils) | 59 | 67 |
| react-dom (+ scheduler) | 51 | 51 |
| app code | 14 | 36 |
| react-router | 12 | 12 |
| @popperjs/core (MUI Tooltip) | 11 | 11 |
| emotion (+ stylis) | 8 | 8 |
| framer-motion | 1 | 37 |
| react, icons, the rest | 4 | 6 |

`bundle-treemap.png` and `bundle-stats.html` show the current build. Load
times are in `lighthouse.md`, including what was tried for Popper and for
merging the remaining small chunks.

# Task 3: code splitting

Everything from here on is as measured at the end of Task 3.

Built with `VITE_SITE_URL=https://caretree.example`, served by `vite preview`,
measured with `node scripts/measure-js.mjs http://localhost:4176/` (390x844,
fresh context, gzip via node zlib, KiB = 1024 bytes).

## Headline

**JS at load on `/`: 325.8 KiB gz (14 files) → 238.6 KiB gz (58 files), −27%.**
The target was < 150 KiB. It is not reachable with this stack without
replacing libraries; the breakdown below shows why.

| | files | raw | gzip |
|---|---|---|---|
| Baseline (`baseline.md`, f60825a, `VITE_SITE_URL` unset) | 14 | 1030.5 | 325.0 |
| Task base, re-measured (95a48a1, same build settings as after) | 14 | 1032.9 | 325.8 |
| After the route split only | 51 | 751.9 | 259.5 |
| After the split + lazy marketing motion (final) | 58 | 679.1 | **238.6** |
| After scroll, baseline | 21 | 1050.0 | 334.1 |
| After scroll, final | 66 | 701.8 | 249.0 |

**Re-measured after the review fixes** (error boundaries, chunk-reload
listener, motion fallback, overlapping cold-load fetches, no Styleguide
chunk in production): **57 files, raw 679.3, gzip 238.6 KiB at load;
65 files, 249.1 KiB after scroll.** That's the same total: the tables
below are from the first pass, and since then the chunk hashes have
changed and the 0.1 KiB `ListContext` chunk has merged into another.

The entry chunk went from 221.6 KiB to 112.4 KiB gz. The baseline's eager
`name-*.js` (49.4) and `marshShared-*.js` (32.1) are gone: they were
rolldown shared chunks holding MUI and app code that `/` doesn't need.
(Today's `marshShared-*.js` is a 0.4 KiB chunk of just the fixture.)

What changed:
1. Every route except `/` is `lazy()`: login, signup, about, privacy, terms,
   styleguide, ProtectedRoute, Layout, every app page, NotFound.
2. `FamilyProvider` moved from `main.tsx` into `Layout`.
3. Marketing components animate with framer's `m` under a `strict`
   `LazyMotion` (`domMin`, loaded as its own chunk), and the hero's
   count-up uses `animateSingleValue` instead of `animate`. This cut the
   framer code `/` downloads by about 20 KiB gz and drops projection, drag,
   layout animation and `animate`'s sequence/timeline support from `/`.

## JS at load (final)

No app-route chunk loads on `/`. measure-js flag list: **App page/layout
chunks loaded: none.**

| file | raw KiB | gzip KiB |
|---|---|---|
| index-MDzd-RB1.js | 357.2 | 112.4 |
| Box-ww_K1mT9.js | 75.2 | 26.4 |
| multi-value-CrlmxYyq.js | 48.2 | 19.0 |
| chunk-OB3PAWPO-BHeF4bjz.js | 39.5 | 14.1 |
| animations-CR_5_i4I.js | 20.2 | 7.2 |
| HeroVignette-C_IP5O2_.js | 12.9 | 5.3 |
| ButtonBase-CCgGjPen.js | 13.7 | 5.3 |
| Grow-C1RnIdb9.js | 10.5 | 3.8 |
| is-svg-component-BMdNonpq.js | 8.0 | 3.4 |
| create-proxy-D-TxgQaq.js | 7.3 | 3.2 |
| react-yIOJJ3r4.js | 8.2 | 3.2 |
| NotificationContext-Cfdjdf3t.js | 7.5 | 2.9 |
| Alert-Dg1APriJ.js | 4.9 | 2.0 |
| emotion-react.browser.esm-tUm6ck_o.js | 4.4 | 1.7 |
| theme-DvZYK-30.js | 4.6 | 1.6 |
| Avatar-DUHft8f1.js | 2.9 | 1.5 |
| Skeleton-B8VA7JFJ.js | 3.3 | 1.4 |
| CircularProgress-C5mDEgmF.js | 3.6 | 1.4 |
| IconButton-DJepU-Pq.js | 3.3 | 1.4 |
| ListItem-hFwUMTKw.js | 3.7 | 1.4 |
| Checkbox-BJFSkMZe.js | 3.1 | 1.4 |
| SwitchBase-WZ41HQcs.js | 2.5 | 1.2 |
| createSvgIcon-Dx5Om8T9.js | 2.4 | 1.1 |
| marshActivity-CXMBTOHI.js | 3.4 | 1.0 |
| Typography-BJ2YcZCY.js | 2.2 | 1.0 |
| Paper-DrDagrv-.js | 2.2 | 1.0 |
| Stack-BOVTA16O.js | 1.9 | 1.0 |
| ListItemText-AM5kiNOc.js | 1.9 | 0.9 |
| useSlot-B8MgMHkw.js | 1.8 | 0.8 |
| AuthContext-DdAWigwd.js | 1.5 | 0.8 |
| ActivityFeed-DXb74_I-.js | 1.4 | 0.7 |
| utils-s_LoXvoN.js | 1.3 | 0.7 |
| Logo-dEWgLykV.js | 1.3 | 0.6 |
| List-DtJX16TO.js | 1.2 | 0.6 |
| motion-Bq0JqP6Q.js | 1.3 | 0.6 |
| FamilySection-DwqLJg25.js | 1.0 | 0.6 |
| mergeSlotProps-zF64710S.js | 1.1 | 0.5 |
| client-DDtdC2Vp.js | 0.8 | 0.5 |
| elevation-D1Nipdem.js | 1.5 | 0.5 |
| LazyContext-DzstR4Kl.js | 0.7 | 0.4 |
| familyColor-658J66l8.js | 0.9 | 0.4 |
| GlobalStyles-BwbAaIt3.js | 0.7 | 0.4 |
| marshShared-CTxop49a.js | 0.7 | 0.4 |
| 15 more files, 0.3 KiB gz or less each (useForkRef, contains, usePrefersReducedMotion, useId ×2, dividerClasses, RtlProvider, listItemButtonClasses, listItemTextClasses, variant-props, visuallyHidden, useEnhancedEffect, pxType, motionFeatures, ListContext) | 3.2 | 2.6 |
| **Total, 58 files** | **679.1** | **238.6** |

`ActivityFeed`, `FamilySection`, `Checkbox`, `Skeleton` and
`CircularProgress` are there because the hero vignette renders the app's
real components.

## New JS after scroll (final)

| file | raw KiB | gzip KiB |
|---|---|---|
| ContributionChart-CNB-t_Jc.js | 5.0 | 2.0 |
| ExpensesVisual-HHyzsCWw.js | 3.4 | 1.6 |
| EmergencyCardVisual-BgLgTyjd.js | 2.9 | 1.5 |
| ActivityVisual-Cfvy9AZj.js | 3.3 | 1.5 |
| DocumentsVisual-BlfOabtP.js | 2.7 | 1.3 |
| TasksVisual-DaeIH2qh.js | 2.3 | 1.1 |
| EmergencyCard-DJQurhTS.js | 2.1 | 0.9 |
| marshContributions-uHIQ6phH.js | 0.9 | 0.4 |
| **Total after scroll, 66 files** | **701.8** | **249.0** |

## What `/` downloads, by package

Each at-load chunk's measured gzip size is split across its modules in
proportion to each module's gzip size in the visualizer's data, because
gzipping modules one by one over-counts. So these are estimates, ±1 KiB.

| package | gzip KiB | share |
|---|---|---|
| @mui/material + @mui/system (+ private-theming, utils) | 68.5 | 29% |
| react-dom (+ scheduler) | 56.8 | 24% |
| framer-motion (+ motion-dom, motion-utils) | 36.7 | 15% |
| app: marketing components | 26.1 | 11% |
| react-router | 13.5 | 6% |
| @popperjs/core (MUI Tooltip) | 11.5 | 5% |
| app: contexts, theme, shared components | 9.8 | 4% |
| emotion (+ stylis) | 7.9 | 3% |
| react | 3.1 | 1% |
| @mui/icons-material | 1.6 | 1% |
| runtime, react-is, clsx, etc. | 3.1 | 1% |
| **Total** | **238.6** | |

The entry chunk on its own (112.4 KiB): react-dom 55.8, marketing
components 21.5, MUI 18.2, @popperjs/core 11.5, other app code 2.8,
icons 1.4, framer-motion 1.0.

### Why 150 KiB is out of reach

react-dom, MUI + emotion, and react-router alone come to about 147 KiB gz,
and the page has to render its own 26 KiB of marketing components and
the hero's motion. Getting under 150 means replacing libraries, not
splitting them. Levers that remain, none of them taken here:

- **Chunk fragmentation, about 15 KiB.** Rolldown moves modules that the
  entry shares with lazy chunks into separate shared chunks, so `/` now
  requests 58 files instead of 14. Gzipping the same 58 files
  concatenated gives 230.0 KiB instead of 238.6. `build.rolldownOptions.output.codeSplitting`
  groups could merge them; not tried, since a wrong group can pull
  app-only MUI (TextField, Autocomplete) back into `/`.
- **MUI Tooltip → Popper.js, 11.5 KiB.** `/` uses Tooltip twice above the
  fold (the mobile menu button and the hero vignette's pause button).
  Loading Tooltip on first hover or focus would cut it, but it changes
  shared UI. Left for a decision.
- **framer-motion, 36.7 KiB.** What's left is the animation engine
  (`multi-value`, 19.0), `domMin`'s features (`animations`, 7.2) and `m`
  plus its render code. The hero vignette needs the engine at load for its
  count-up and its `pop` variant. Only rewriting those as CSS transitions
  would remove it.

## Vite build output (largest chunks, kB = 1000 bytes)

| chunk | raw | gzip |
|---|---|---|
| index-MDzd-RB1.js | 365.72 | 116.18 |
| Box-ww_K1mT9.js | 77.00 | 27.20 |
| Layout-IzbPjkN_.js | 72.27 | 22.71 |
| TextField-DqbBKeZS.js | 72.38 | 22.19 |
| LightModeOutlined-ClQf-4Tr.js (full framer: projection, drag, gestures; app only) | 61.35 | 20.00 |
| multi-value-CrlmxYyq.js | 49.32 | 19.63 |
| chunk-OB3PAWPO-BHeF4bjz.js (react-router) | 40.39 | 14.53 |
| Autocomplete-Du7dslDh.js | 26.31 | 9.16 |
| animations-CR_5_i4I.js | 20.68 | 7.45 |
| HeroVignette-C_IP5O2_.js | 13.22 | 5.48 |
| ButtonBase-CCgGjPen.js | 14.00 | 5.45 |
| ExpensesPage-sSwcVbtv.js | 12.92 | 4.77 |
| TasksPage-FV199r8Z.js | 12.08 | 4.56 |
| DashboardPage-N0Xr46cX.js | 11.95 | 4.04 |

120 JS chunks in all. Vite still warns that the index chunk is over 500 kB
raw (365.72 kB now, down from 757.71).

## Visualizer

`ANALYZE=1 npm run build` writes `dist/stats.html` (rollup-plugin-visualizer
7.3, treemap, gzip sizes). It works under Vite 8/rolldown. The plugin is
imported only when `ANALYZE` is set.

- `bundle-treemap.png`: screenshot, 1440x900.
- `bundle-stats.html`: the interactive treemap (0.86 MB). Switch it to
  "Gzip" at the top.

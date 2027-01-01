# Phase 5e baseline (untouched code, HEAD f60825a)

Built with `VITE_SITE_URL` unset; served by `vite preview` on :4173.

## Does `vite preview` gzip?

Yes. `curl -H 'Accept-Encoding: gzip'` against `/assets/index-CIJ_qQdu.js` returns
`Content-Encoding: gzip` (226,139 bytes vs 755,316 uncompressed). So no preview
middleware was added to `vite.config.ts`. For the "without compression" numbers
I served the same `dist/` from a throwaway static Node server (no compression,
not committed) on :4174.

## Vite build output (raw / gzip, as Vite prints, kB = 1000 bytes)

| chunk | raw | gzip |
|---|---|---|
| index-CIJ_qQdu.js | 755.31 | 228.02 |
| name-Di6aAb3h.js | 146.66 | 51.08 |
| marshShared-pv7AtRQw.js | 94.56 | 33.12 |
| HeroVignette-DT8RzlfM.js | 28.52 | 10.92 |
| pxType-Cv-Bvned.js | 8.81 | 3.13 |
| elevation-C56BFjSY.js | 5.61 | 2.05 |
| ContributionChart-BymGlOqo.js | 5.02 | 2.00 |
| useSlot-jBIYFcyB.js | 3.58 | 1.60 |
| ExpensesVisual-DuFBf_-o.js | 3.22 | 1.54 |
| EmergencyCardVisual-BvCBmKYs.js | 2.84 | 1.51 |
| Avatar-DDvdy0jm.js | 2.96 | 1.50 |
| ActivityVisual-CDVBWJQE.js | 3.17 | 1.45 |
| DocumentsVisual-On2sAgj-.js | 2.62 | 1.28 |
| createSvgIcon-BlczefnD.js | 2.45 | 1.15 |
| TasksVisual-F-g_s14C.js | 2.11 | 1.07 |
| marshActivity-co44uHlG.js | 3.49 | 1.04 |
| ListItemText-Wy5C5IoF.js | 2.05 | 0.98 |
| marshContributions-uHIQ6phH.js | 0.94 | 0.42 |
| rolldown-runtime-CbXtAM7H.js | 0.58 | 0.36 |
| useId-BeMuNe_4.js | 0.46 | 0.32 |
| useEnhancedEffect-4DPB6cfD.js | 0.17 | 0.16 |

`index.html` 2.68 / 1.11. Vite warns the index chunk exceeds 500 kB. Everything
(all app pages, Layout, auth) is in the one index chunk.

## `scripts/measure-js.mjs http://localhost:4173/` (390x844, gzip via node zlib)

Sizes here are KiB (1024), decoded bodies, so they differ from Vite's kB.

**At load (networkidle): 14 files, raw 1030.5 KiB, gzip 325.0 KiB**

| file | raw | gzip |
|---|---|---|
| index-CIJ_qQdu.js | 737.6 | 220.8 |
| name-Di6aAb3h.js | 143.2 | 49.4 |
| marshShared-pv7AtRQw.js | 92.3 | 32.1 |
| HeroVignette-DT8RzlfM.js | 27.9 | 10.6 |
| pxType-Cv-Bvned.js | 8.6 | 3.1 |
| elevation-C56BFjSY.js | 5.5 | 2.0 |
| useSlot-jBIYFcyB.js | 3.5 | 1.6 |
| Avatar-DDvdy0jm.js | 2.9 | 1.5 |
| createSvgIcon-BlczefnD.js | 2.4 | 1.1 |
| marshActivity-co44uHlG.js | 3.4 | 1.0 |
| ListItemText-Wy5C5IoF.js | 2.0 | 1.0 |
| rolldown-runtime-CbXtAM7H.js | 0.6 | 0.4 |
| useId-BeMuNe_4.js | 0.5 | 0.3 |
| useEnhancedEffect-4DPB6cfD.js | 0.2 | 0.2 |

**After scroll: 21 files, raw 1050.0 KiB, gzip 334.1 KiB** (+7 lazy visuals, +9.1 KiB gz):
ContributionChart 2.0, ExpensesVisual 1.5, EmergencyCardVisual 1.5,
ActivityVisual 1.4, DocumentsVisual 1.2, TasksVisual 1.1, marshContributions 0.4.

App page/layout chunks (DashboardPage, Layout, ...): none, as expected.

## Third-party requests on `/`

- `fonts.googleapis.com/css2?family=Inter...&family=Fraunces:opsz,wght@9..144...` (render-blocking stylesheet)
- `fonts.gstatic.com` woff2: Inter, Fraunces
- `accounts.google.com/gsi/client` (Google Identity script, loaded on `/`)

## Lighthouse mobile, `/` (default mobile throttling, 2 runs each)

| | Perf | A11y | Best Pr. | SEO | LCP | CLS | TBT | FCP | Speed Index | Transfer |
|---|---|---|---|---|---|---|---|---|---|---|
| Compressed (preview) run 1 | 70 | 100 | 100 | 82 | 4.8 s | 0 | 200 ms | 4.0 s | 4.0 s | 552 KiB |
| Compressed (preview) run 2 | 70 | 100 | 100 | 82 | 4.9 s | 0.018 | 170 ms | 4.0 s | 4.0 s | 566 KiB |
| Uncompressed run 1 | 58 | 100 | 100 | 82 | 8.0 s | 0.018 | 100 ms | 7.0 s | 7.0 s | 1,270 KiB |
| Uncompressed run 2 | 57 | 100 | 100 | 82 | 8.6 s | 0.018 | 150 ms | 7.5 s | 7.5 s | 1,270 KiB |

SEO 82 failures: no meta description; `robots.txt` not valid (SPA fallback
serves index.html for it).

Reports: `lighthouse-home-before.html` (compressed, run 1) and
`lighthouse-home-before-uncompressed.html` (uncompressed, run 1).
The compressed configuration is the apples-to-apples baseline for after numbers.

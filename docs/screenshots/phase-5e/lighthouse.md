# Phase 5e Lighthouse results (Task 7)

Lighthouse 12.8.2, default mobile settings (simulated slow 4G: 150 ms RTT,
1.6 Mbps, 4x CPU slowdown), Playwright's Chromium, `npm run build` with
`VITE_SITE_URL=https://caretree.example`, served by `npm run preview`
(HTTP/1.1, gzip). Every figure is the median, with the range in brackets.

**All four categories are at least 95 on all four pages. The LCP target for
`/` (under 1.5s) is missed: about 2.4s, down from 4.9s.** The reason is below.

## Final build

Re-run after the review fixes, 3 runs per page. The saved `*-after.html`
reports are the median runs from this set; the tables further down are from
the optimization work just before it and tell the same story.

| | Performance (each run) | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| `/` | 95, 97, 97 | 100 | 100 | 100 | 1.55 s | 2.36 s | 70 ms | 0 |
| `/about` | 95, 96, 95 | 100 | 100 | 100 | 1.68 s | 2.76 s | 21 ms | 0 |
| `/privacy` | 95, 95, 95 | 100 | 100 | 100 | 1.68 s | 2.75 s | 24 ms | 0 |
| `/terms` | 95, 95, 96 | 100 | 100 | 100 | 1.69 s | 2.76 s | 16 ms | 0 |

## `/`, before and after

| | Phase baseline (2 runs) | Start of this task (5 runs) | After (5 runs) |
|---|---|---|---|
| Performance | 70 | 75 (75–75) | **97 (96–97)** |
| Accessibility | 100 | 100 | **100** |
| Best practices | 100 | 100 | **100** |
| SEO | 82 | 100 | **100** |
| FCP | 4.0 s | 3.54 s (3.53–3.63) | **1.59 s (1.59–1.66)** |
| LCP | 4.8–4.9 s | 4.66 s (4.61–4.72) | **2.49 s (2.49–2.56)** |
| TBT | 170–200 ms | 51 ms (46–80) | **38 ms (34–85)** |
| CLS | 0–0.018 | 0 | **0** |
| Speed Index | 4.0 s | 3.54 s (3.53–3.63) | **1.59 s (1.59–1.66)** |
| Total transfer | 552–566 KiB | 391 KiB | **347 KiB** |

"Phase baseline" is `baseline.md`. "Start of this task" has Tasks 1–6 in:
the metadata, the route split, self-hosted fonts, no Google script on `/`.

## The other public pages

| | Performance, before (1 run) | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|---|
| `/about` | 78 | **95 (95–95)** | 100 | 100 | 100 | 1.68 s | 2.75 s | 23 ms | 0 |
| `/privacy` | 78 | **95 (95–95)** | 100 | 100 | 100 | 1.68 s | 2.75 s | 21 ms | 0 |
| `/terms` | 78 | **95 (95–96)** | 100 | 100 | 100 | 1.68 s | 2.75 s | 14 ms | 0 |

3 runs each. They score a little under `/` because their own chunk is
fetched after the entry, which costs one more round trip, and 95 leaves no
margin: a slower machine could show 94.

Reports (each the median run): `lighthouse-home-after.html`,
`lighthouse-about-after.html`, `lighthouse-privacy-after.html`,
`lighthouse-terms-after.html`.

## What each change was worth on `/`

Applied in this order, 3 runs each.

| Change | Performance | FCP | LCP |
|---|---|---|---|
| Start | 75 | 3.54 s | 4.66 s |
| One chunk for what `/` needs at load (57 → 16 requests, 238.7 → 223.4 KiB gz) | 89 | 2.26 s | 3.47 s |
| Hero preview and animation code requested after the first paint | 94 | 1.79 s | 2.84 s |
| Fonts cropped to the weights in use (115 → 91 KB) | 95 | 1.79 s | 2.69 s |
| Sections below the hero requested after the first paint (entry 183.6 → 161.6 KiB gz) | 97 | 1.59 s | 2.49 s |

Tried and not kept:
- **Two `requestAnimationFrame`s as the "after the first paint" signal.**
  LCP didn't move (3.46 s). Both can run before the frame is on screen, so
  the preview still competed with it. The browser's own
  first-contentful-paint entry is used instead.
- **Dropping the header's MUI Tooltip, and Popper with it** (11 KiB gz).
  Removing it outright, the most a lazy version could save, gave FCP 1.64 s,
  LCP 2.47 s and Performance 96: no difference beyond the noise.
- **Merging the remaining small shared chunks** with `entriesAware` groups.
  Fewer files (16–23), but app-only code came with them: 267–269 KiB gz at
  load instead of 228.

## Why LCP isn't under 1.5s

The LCP element is the subhead under the headline. On the unthrottled
machine it paints at about 150 ms, in the same frame as the first paint.
Lighthouse then simulates the phone connection, and counts everything that
had to arrive before that paint:

| Before the paint | Transfer | At 1.6 Mbps |
|---|---|---|
| HTML | 2 KiB | 0.01 s |
| Entry chunk | 162 KiB | 0.81 s |
| Fraunces + Inter | 90 KiB | 0.45 s |
| Connection, request round trips, running React at 4x slowdown | | the rest, about 1.2 s |

The entry chunk is about 59 KiB MUI, 51 react-dom, 14 the app's own code, 12
react-router, 11 Popper, 8 emotion, 6 everything else. The page is rendered
in the browser, so none of its text can paint before all of that has arrived
and run. react-dom, react-router, MUI and emotion are needed by every route.

To see where the floor is, I measured throwaway variants of the same build
(none committed, 3 runs each):

| Variant | Performance | FCP | LCP |
|---|---|---|---|
| This build over HTTP/2 with brotli and TLS, as a real host serves it | 98 (95–98) | 1.60 s | 2.15 s (2.15–2.39) |
| Starting point over HTTP/2 with brotli and TLS | 94 (90–95) | 1.98 s | 2.57 s (2.56–3.07) |
| Hero's HTML and CSS already in `index.html`, JavaScript as now | 98 | 1.51 s | 2.33 s |
| Same, with the JavaScript removed: HTML, CSS and fonts only | 100 | 0.60 s | 1.51 s |

So a page with **no JavaScript at all** still comes out at 1.51 s, because of
the two preloaded fonts. No amount of splitting or trimming the bundle gets
this page under 1.5 s. It would take all of these:

1. The hero prerendered as HTML at build time (or rendered on a server), so
   the text doesn't wait for React.
2. The JavaScript loaded after that text has painted. The third row shows
   that prerendering alone isn't enough.
3. Fewer font bytes ahead of the paint: a fixed-size cut of Fraunces for the
   headline instead of its whole `opsz` axis, or no font preloads and a
   visible swap.

Prerendering was ruled out for this phase, and Fraunces' `opsz` axis is part
of the design system. The simulated 2.49 s is inside the "good" range for
LCP (2.5 s or less), but only just.

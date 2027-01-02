# Phase 6 performance

**`/` loads 0.6 KiB more JavaScript than before the phase. /login's
Lighthouse performance score dropped 4 points, from 92 to 88.** The details
and what would recover them are below.

Base is 3d705ea, the commit before Phase 6. Both builds ran `npm run build`
with `VITE_SITE_URL=https://caretree.example` and were served by
`vite preview`.

## JavaScript at load (`scripts/measure-js.mjs`)

Measured at a 390×844 viewport with a fresh context and no cache. gzip is
node zlib at its default level.

| | `/` at load | `/login` at load |
|---|---|---|
| base 3d705ea | 31 files, 228.7 KiB | 51 files, 296.8 KiB |
| Phase 6 | 32 files, 229.3 KiB | 59 files, 306.1 KiB |
| change | +1 file, **+0.6 KiB** | +8 files, +9.3 KiB |

Phase 5e's summary figure for `/` was 229 KiB.

### Where `/`'s +0.6 KiB comes from

Phase 6 first added 1.3 KiB. Moving the account-only code out of the
modules every page loads brought that down to 0.6 KiB. Those moves were the
account calls, the account actions in AuthContext, the noindex logic and
the avatar-hue helpers. Two small chunks were also merged. What is left is
built into the phase:

- **About 0.3 KiB: the two new routes.** `/forgot-password` and
  `/reset-password` are lazy routes in the entry chunk, and the new chunk
  names go into its preload list.
- **About 0.3 KiB: the garden hills are their own file.** The auth pages'
  brand panel shares `GardenHills` with the marketing page. It used to sit
  inside `MarketingSections` and is now a 1.5 KiB `garden` chunk, which also
  holds the play/pause icons. The bundler can't fold a module shared by two
  lazy chunks into the entry.
- **About 0.1 KiB: `theme.ts`.** The filled error button's text color and
  the outlined error button override, both AA fixes.
- **About 0.1 KiB: `api/client.ts`.** The 401 now clears the token only if
  it is the one the request sent, and the client parses Retry-After.

### /login

Both /login figures include useWarmApp's idle prefetch of the app shell
(Layout and framer-motion's chunks). It runs after first paint and was
already there at base. /login's own import graph has no framer-motion. The
preload lists of LoginPage, SignupPage, ForgotPasswordPage and
ResetPasswordPage were checked, and none of them includes multi-value,
animations, is-svg-component or motionFeatures.

## Lighthouse, /login

Lighthouse 12.8.2 with default mobile settings, run in Playwright's
Chromium. Each page had 3 runs, and the figures are medians. The saved
reports are the median runs.

| /login | Perf (runs) | A11y | BP | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| base | 83, 93, 92 → 92 | 100 | 100 | 100 | 1.9 s | 3.1 s | 60 ms | 0.039 |
| Phase 6 | 88, 89, 88 → 88 | 100 | 100 | 100 | 2.1 s | 3.4 s | 150 ms | 0 |

Reports: [before](lighthouse-login-before.html),
[after](lighthouse-login-after.html).

**/login's performance score dropped 4 points.** The LCP element is the
same subtitle paragraph in both builds. Most of the difference is scripting
in the entry chunk on /login. Script bootup went from 155 ms to 220 ms, with
one long task of 116 ms, which shows up as TBT going from 60 to 150 ms.
CLS improved from 0.039 to 0.

Phase 5e measured only the marketing pages (`/` at 97, and about, privacy
and terms at 95). Phase 6 has no earlier /login target to compare against.

### What would recover it

- **Load the brand panel only on desktop.** `AuthLayout` renders
  `AuthBrandPanel` only from `md` up. It imports the panel statically,
  though, so mobile still downloads and parses the panel and the `garden`
  chunk. A lazy import behind the same media query would take that off the
  mobile run Lighthouse measures.
- **Defer the Google sign-in script until after first paint.**
  `GoogleSignInButton` requests the Google Identity Services script when it
  mounts (`utils/loadGoogleIdentity`). Starting it after first paint, or
  when the user first interacts, would move that scripting off the
  critical path.

Neither was measured here. Both would need a Lighthouse re-run to confirm.

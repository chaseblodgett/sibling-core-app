# Design System v2 (Phase 2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give Caretree's design system the foundational building blocks (motion, elevation, loading skeletons, a standardized icon set, a light theme, and typography polish) that later POLISH_PLAN phases (shell redesign, dashboard, page polish) will build on, and expose them all on a hidden `/styleguide` dev route.

**Architecture:** Each token family lives in its own file under `frontend/src/theme/` (`motion.ts`, `elevation.ts`, `icons.ts`, `theme.ts`) so later phases import exactly what they need. The dark/light split is threaded through a new `ThemeModeContext` (localStorage + system-preference default) that the MUI `theme.ts` factory and every mode-sensitive consumer (`familyColor.ts`, `ParentKeyInfo`, `MarketingPage`, `CalendarPage`, `LoginPage`/`SignupPage`) read from, rather than inverting colors programmatically — DESIGN.md already warns the garden palette and shadows need their own hand-picked light values, not an automatic inverse.

**Tech Stack:** React 19 + TypeScript, MUI v9 + Emotion (existing), `framer-motion` (new dependency), Vite 8. No backend changes. No new test framework — this project has zero frontend tests today (Vitest/RTL lands in POLISH_PLAN Phase 13); verification here is `tsc -b && vite build`, `oxlint`, and manual/scripted browser screenshots per the Standing Preamble, consistent with how Phase 0's audit was verified.

**Spec:** `POLISH_PLAN.md` → Phase 2 ("Design system v2"), read together with `DESIGN.md` (current tokens/patterns) and `docs/AUDIT.md` (Phase 0 baseline — notably the confirmed `muted`-token contrast failure and the "dark theme only" known gap this phase explicitly overrides).

## Global Constraints

- Follow DESIGN.md's existing tokens/patterns for anything this plan doesn't explicitly change (60/30/10 color rule, rectangular 10px/16px radii, Fraunces-for-titles-only, sentence-case copy, `useConfirm`/toast patterns) — don't relitigate those.
- Motion durations: fast = 120ms, base = 200ms, slow = 360ms. Easings: a standard ease-out curve plus a gentle spring. Every motion variant must collapse to no-motion under `prefers-reduced-motion: reduce`.
- Motion is allowed for: state changes, entrance of new content, feedback (e.g. a completed checkbox, a loaded skeleton resolving to content). Motion is not allowed for: pure decoration, or anything that loops/plays continuously (a one-way loading shimmer is the one explicit exception, and it still freezes under reduced motion).
- Exactly 3 elevation tiers (0 flat / 1 card / 2 floated), each with a subtle top-edge inset highlight plus a soft shadow, defined for both dark and light. Plus one glass/blur surface token for overlays, and one hover/press sx helper for interactive cards.
- Exactly 4 skeleton components: `SkeletonTaskRow`, `SkeletonStatTile`, `SkeletonFamilyBlock`, `SkeletonDocumentCard`. Shimmer must respect reduced motion (freeze to a static panel, no sweep).
- Icon style: MUI **Outlined** (justified in DESIGN.md: thin uniform strokes match Inter's geometric-humanist letterforms and the app's hairline-weight borders; Rounded's soft thick terminals would clash with the rectangular 10px-radius button geometry). One icon per resource — Tasks, Expenses, Documents, Parents, Calendar, Family, Activity — defined once in `src/theme/icons.ts`.
- Light theme is a true sibling of dark (warm paper surfaces, the same pine/clay brand colors, deepened where needed for contrast on a light ground) — not a naive CSS invert. Stored in `localStorage`, defaulting to system preference (`prefers-color-scheme`). Every existing page must render correctly in both.
- Typography: explicit `fontOpticalSizing: "auto"` on every Fraunces display size; a shared `tabular-nums` style applied to money and date figures; the heading scale tightened per Task 5's exact values.
- `/styleguide` must be unreachable in a production build (gated on `import.meta.env.DEV`), not just hidden from navigation.
- No backend changes. No new frontend test framework.

## Review Focus

- **Reduced motion must zero out movement, not just speed it up.** A user with `prefers-reduced-motion: reduce` who loads a skeleton-heavy page or triggers a motion variant should see no shimmer sweep and no sliding/scaling — instant final state. Covered by Task 1's and Task 7's own verification steps (toggle the OS/DevTools emulation flag and look).
- **Freshly invented light-mode garden-palette hex values could repeat the audit's own contrast bug.** `docs/AUDIT.md` already found the dark `muted` token failing 4.5:1 against `canvas` — a hand-picked light palette is exactly as easy to get wrong. Covered by Task 4's contrast-check step (compute each of the 6 light `text`-on-`bg` pairs before committing).
- **A theme choice stored in localStorage that disagrees with the OS can still flash the wrong background on reload**, since `index.html`'s pre-paint background color is keyed only off `prefers-color-scheme`. Covered by Task 2's verification step (set light explicitly while the OS is dark, hard-reload, confirm no jarring flash — and document the known residual limitation).
- **`/styleguide` could be reachable in a production build even if hidden from nav**, if the gate is done wrong (e.g. a client-side conditional that still ships the route's JS and matches the path). Covered by Task 8's verification step (`npm run build && npm run preview`, confirm the path 404s).
- **Hardcoded hex colors outside the ones this plan enumerates could still break under light mode.** Covered by Task 10's final grep sweep, confirming every remaining raw hex literal is intentionally mode-invariant (print styles, the Logo's fixed brand-color variant) rather than an overlooked dark-only value.

---

## Task 1: Motion tokens and reduced-motion hook

**Files:**
- Modify: `frontend/package.json` (add `framer-motion` dependency)
- Create: `frontend/src/hooks/usePrefersReducedMotion.ts`
- Create: `frontend/src/theme/motion.ts`

**Interfaces:**
- Produces: `usePrefersReducedMotion(): boolean` (hooks/usePrefersReducedMotion.ts)
- Produces (theme/motion.ts): `motionDuration: { fast: 0.12, base: 0.2, slow: 0.36 }` (seconds, for framer-motion `transition.duration`); `motionEase: { out: [0.4, 0, 0.2, 1], spring: { type: "spring", stiffness: 300, damping: 30 } }`; `fadeRise: Variants`; `scaleIn: Variants`; `staggerChildren: Variants`; `listItem: Variants`; `withReducedMotion(variants: Variants, reduced: boolean): Variants`.

- [ ] **Step 1: Install framer-motion**

Run: `cd frontend && npm install framer-motion`
Expected: `framer-motion` appears in `frontend/package.json` dependencies, compatible with React 19 (confirm no peer-dep warning in the install output).

- [ ] **Step 2: Implement `usePrefersReducedMotion`**

```ts
export function usePrefersReducedMotion(): boolean {
  // reads window.matchMedia("(prefers-reduced-motion: reduce)").matches on
  // mount, subscribes to its "change" event, cleans up on unmount
}
```

- [ ] **Step 3: Implement `theme/motion.ts`**

Export the exact tokens listed in Interfaces above. `fadeRise`: `hidden: { opacity: 0, y: 12 }`, `visible: { opacity: 1, y: 0, transition: { duration: motionDuration.base, ease: motionEase.out } }`. `scaleIn`: `hidden: { opacity: 0, scale: 0.96 }`, `visible: { opacity: 1, scale: 1, transition: { duration: motionDuration.base, ease: motionEase.out } }`. `staggerChildren`: a container variant whose `visible.transition` is `{ staggerChildren: 0.06, delayChildren: 0.04 }`. `listItem`: like `fadeRise` but `y: 8` and `duration: motionDuration.fast`, meant as the child variant under `staggerChildren`. `withReducedMotion(variants, reduced)` returns `variants` unchanged when `reduced` is false, and when true returns a variant object with the same keys but every `hidden`/`visible`-style entry reduced to `{ opacity: 0 }` / `{ opacity: 1, transition: { duration: 0 } }` (no position/scale change, no stagger).

- [ ] **Step 4: Manual verification**

Run: `cd frontend && npx tsc -b` (no emit, just typecheck) — expect success.
In a throwaway component (or directly in the Task 8 styleguide page later), confirm: with OS/DevTools "emulate CSS prefers-reduced-motion: reduce" ON, `usePrefersReducedMotion()` returns `true` and flips immediately if you toggle the emulation while the page is open (no reload needed).

- [ ] **Step 5: Commit**

```bash
git add frontend/package.json frontend/package-lock.json frontend/src/hooks/usePrefersReducedMotion.ts frontend/src/theme/motion.ts
git commit -m "Add motion tokens and reduced-motion hook"
```

---

## Task 2: Theme-mode infrastructure (light/dark split, context, toggle)

**Files:**
- Create: `frontend/src/theme/colors.ts`
- Modify: `frontend/src/theme/theme.ts`
- Create: `frontend/src/context/ThemeModeContext.tsx`
- Modify: `frontend/src/main.tsx`
- Modify: `frontend/index.html`
- Create: `frontend/src/components/ThemeToggleButton.tsx`
- Modify: `frontend/src/components/Layout.tsx`

**Interfaces:**
- Produces (`theme/colors.ts`): `export type ThemeColors = { primary, primaryPressed, primaryTint, onPrimary, linkBlue, linkBluePressed, canvas, surface, surfaceSoft, hairline, hairlineSoft, hairlineStrong, inkDeep, ink, charcoal, slate, steel, muted, onDark, success, warning, error }` (same shape as today's dark-only `colors` object in theme.ts); `export const darkColors: ThemeColors`; `export const lightColors: ThemeColors`.
- Produces (`theme/theme.ts`): `export function buildTheme(mode: "light" | "dark"): Theme`; keeps existing `export const cardRadius = 16`; **removes** `export const singleShadowTier` (superseded by Task 3's `elevationShadow`).
- Produces (`context/ThemeModeContext.tsx`): `export type ThemeMode = "light" | "dark"`; `export function ThemeModeProvider({ children }: { children: ReactNode })`; `export function useThemeMode(): { mode: ThemeMode; toggleMode: () => void }`.
- Produces (`components/ThemeToggleButton.tsx`): `export function ThemeToggleButton()` — a `Tooltip`-wrapped `IconButton`, `aria-label="Switch to light theme"` / `"Switch to dark theme"` depending on current mode, rendering `DarkModeOutlined`/`LightModeOutlined` from `@mui/icons-material`.
- Consumes: `useThemeMode()` from Task 2 itself (ThemeToggleButton, Layout); `buildTheme` and `ThemeModeProvider`/`useThemeMode` wired together in `main.tsx`.

- [ ] **Step 1: Write `theme/colors.ts`**

Move today's hardcoded `colors` object out of `theme.ts` verbatim as `darkColors`. Add `lightColors` with these exact values (warm paper, same pine/clay family, deepened where a light ground needs more contrast):

```
primary: "#2f7a52", primaryPressed: "#255f40", primaryTint: "#e3efe6", onPrimary: "#ffffff",
linkBlue: "#2f6e8f", linkBluePressed: "#1f566f",
canvas: "#fffdfa", surface: "#f4f0e6", surfaceSoft: "#ece6d6",
hairline: "#e4ddc9", hairlineSoft: "#ece6d6", hairlineStrong: "#cdc3a8",
inkDeep: "#000000", ink: "#201d16", charcoal: "#2a2518", slate: "#6b6354", steel: "#8b8572", muted: "#978f74",
onDark: "#ffffff",
success: "#2f7a4a", warning: "#b5602f", error: "#c13f30"
```

- [ ] **Step 2: Rewrite `theme/theme.ts` as a `buildTheme(mode)` factory**

Replace the single hardcoded `createTheme({...})` call with `buildTheme(mode: "light" | "dark")` that picks `darkColors`/`lightColors` by `mode`, sets `palette.mode`, and otherwise keeps every existing `components` override, `typography` block, and `shape.borderRadius` as-is (parametrized on the chosen colors object instead of the old closed-over `colors` const). `MuiCssBaseline`'s `":root": { colorScheme: mode }` and the `*:focus-visible` outline color both come from the chosen colors object. Delete `singleShadowTier` entirely (Task 3 replaces its one use with `elevationShadow`). Keep `cardRadius` exported unchanged.

- [ ] **Step 3: Write `context/ThemeModeContext.tsx`**

`ThemeModeProvider` initializes `mode` from `localStorage.getItem("caretree-theme-mode")`, falling back to `window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"` when absent. `toggleMode()` flips the value and writes it to the same localStorage key. Follow the existing `NotificationContext.tsx` pattern (`createContext<Value | undefined>`, `useContext` + throw-if-missing in `useThemeMode`).

- [ ] **Step 4: Rewire `main.tsx`**

Introduce an internal `ThemedApp` component that calls `useThemeMode()`, builds `const theme = useMemo(() => buildTheme(mode), [mode])`, and renders the existing `ThemeProvider`/`CssBaseline`/`BrowserRouter`/`NotificationProvider`/`AuthProvider`/`FamilyProvider`/`App` tree unchanged beneath it. `createRoot(...).render` wraps `<StrictMode><ThemeModeProvider><ThemedApp /></ThemeModeProvider></StrictMode>`.

- [ ] **Step 5: Update `index.html`**

Change `<meta name="color-scheme" content="dark">` to `content="light dark"`. Change the pre-paint inline style block to:
```css
html, body { background-color: #181c15; }
@media (prefers-color-scheme: light) { html, body { background-color: #f4f0e6; } }
```
(matches `darkColors.surface` / `lightColors.surface`). Note in a code comment that this only matches system preference, not a stored explicit override — acceptable first-paint limitation, documented here rather than solved with a blocking inline script.

- [ ] **Step 6: Write `components/ThemeToggleButton.tsx`** per the Interfaces signature above.

- [ ] **Step 7: Add the toggle to `components/Layout.tsx`**

Render `<ThemeToggleButton />` once in the desktop `Stack` (before the "Log out" `Button`) and once in the mobile toolbar row (next to the mobile "Log out" `Button`), matching their existing `sx={{ display: {...} }}` visibility pattern — no new wrapper needed since `ThemeToggleButton` is a single self-contained element.

- [ ] **Step 8: Build and manual verification**

Run: `cd frontend && npm run build` — expect success (this also typechecks via `tsc -b`).
Run: `npm run dev`, open the app, confirm: (a) the toggle flips the whole app between dark and light instantly; (b) reloading preserves the last choice via localStorage; (c) clearing the localStorage key and reloading picks up the OS preference; (d) set light explicitly while the OS is in dark mode, hard-reload, and confirm there's at most a brief flash (not a jarring one) before React paints — per Review Focus item 3.

- [ ] **Step 9: Commit**

```bash
git add frontend/src/theme/colors.ts frontend/src/theme/theme.ts frontend/src/context/ThemeModeContext.tsx frontend/src/main.tsx frontend/index.html frontend/src/components/ThemeToggleButton.tsx frontend/src/components/Layout.tsx
git commit -m "Add light/dark theme-mode infrastructure and toggle"
```

---

## Task 3: Elevation, surfaces, and interactive-card states

**Files:**
- Create: `frontend/src/theme/elevation.ts`
- Modify: `frontend/src/pages/LoginPage.tsx`
- Modify: `frontend/src/pages/SignupPage.tsx`

**Interfaces:**
- Consumes: `motionDuration` from `theme/motion.ts` (Task 1); `ThemeMode`-shaped `"light" | "dark"` string (no import needed, just the literal union).
- Produces: `export function elevationShadow(mode: "light" | "dark", tier: 1 | 2): string`; `export function glassSurfaceSx(mode: "light" | "dark"): SxProps` (an object with `backdropFilter`, `backgroundColor`, `border`); `export function interactiveCardSx(mode: "light" | "dark"): SxProps` (hover/active transform + shadow, transition timed off `motionDuration`).

- [ ] **Step 1: Implement `elevationShadow`**

Dark: tier 1 → `"inset 0 1px 0 0 rgba(255,255,255,0.05), rgba(0,0,0,0.45) 0px 4px 14px 0px"`; tier 2 → `"inset 0 1px 0 0 rgba(255,255,255,0.06), rgba(0,0,0,0.5) 0px 20px 44px -12px"`.
Light: tier 1 → `"inset 0 1px 0 0 rgba(255,255,255,0.6), rgba(32,23,12,0.10) 0px 4px 14px 0px"`; tier 2 → `"inset 0 1px 0 0 rgba(255,255,255,0.7), rgba(32,23,12,0.14) 0px 20px 44px -12px"`.

- [ ] **Step 2: Implement `glassSurfaceSx`**

Dark: `{ backdropFilter: "blur(16px) saturate(140%)", backgroundColor: "rgba(24,28,21,0.72)", border: "1px solid rgba(255,255,255,0.08)" }`.
Light: `{ backdropFilter: "blur(16px) saturate(140%)", backgroundColor: "rgba(255,255,255,0.72)", border: "1px solid rgba(0,0,0,0.06)" }`.

- [ ] **Step 3: Implement `interactiveCardSx`**

Returns an object with a `transition` using `${motionDuration.fast}s` (press) / `${motionDuration.base}s` (hover) timings, `"&:hover"` → `transform: "translateY(-1px)"` + `boxShadow: elevationShadow(mode, 1)`, `"&:active"` → `transform: "translateY(0)"` + `boxShadow: "none"`.

- [ ] **Step 4: Migrate `LoginPage.tsx` and `SignupPage.tsx` off `singleShadowTier`**

Both currently `import { cardRadius, singleShadowTier } from "../theme/theme"` and apply `boxShadow: singleShadowTier` to their card `Paper`. Change to `import { useTheme } from "@mui/material/styles"` + `import { elevationShadow } from "../theme/elevation"`, and compute `boxShadow: elevationShadow(theme.palette.mode, 1)` where `theme` comes from `const theme = useTheme();` inside the component.

- [ ] **Step 5: Build and manual verification**

Run: `cd frontend && npm run build`.
Open `/login` and `/signup` in both themes; confirm the card shadow still reads correctly (visually equivalent to before in dark, newly legible in light).

- [ ] **Step 6: Commit**

```bash
git add frontend/src/theme/elevation.ts frontend/src/pages/LoginPage.tsx frontend/src/pages/SignupPage.tsx
git commit -m "Add elevation/surface tokens, migrate Login/Signup off singleShadowTier"
```

---

## Task 4: Light-mode garden palette and mode-aware consumers

**Files:**
- Modify: `frontend/src/utils/familyColor.ts`
- Modify: `frontend/src/components/ParentKeyInfo.tsx`
- Modify: `frontend/src/pages/MarketingPage.tsx`
- Modify: `frontend/src/pages/CalendarPage.tsx`
- Modify: `frontend/src/pages/DashboardPage.tsx`
- Modify: `frontend/src/pages/TasksPage.tsx`
- Modify: `frontend/src/pages/ExpensesPage.tsx`
- Modify: `frontend/src/pages/DocumentsPage.tsx`
- Modify: `frontend/src/pages/ParentsPage.tsx`
- Modify: `frontend/src/pages/FamilyPage.tsx`

**Interfaces:**
- Produces (`utils/familyColor.ts`): `familyColorMap(families: Family[], mode: "light" | "dark"): Map<string, FamilyColor>` — signature gains the `mode` parameter; `FamilyColor` shape unchanged.
- Consumes: `theme.palette.mode` via MUI's own `useTheme()` in every page that calls `familyColorMap`.

- [ ] **Step 1: Add the light garden palette to `familyColor.ts`**

Add a `LIGHT_PALETTE: FamilyColor[]` sibling array to the existing `PALETTE` (rename it `DARK_PALETTE` for clarity), same six-hue order (sage, clay, dusty blue, gold, plum, bark), these exact values:

```
{ bg: "#e7f0e9", border: "#4f9c6c", text: "#1f4a30" }, // sage
{ bg: "#f6e3d6", border: "#c1713f", text: "#6b3012" }, // clay
{ bg: "#e2eef5", border: "#4a86a8", text: "#1d425a" }, // dusty blue
{ bg: "#f5ecd2", border: "#b98b2e", text: "#5c430f" }, // gold
{ bg: "#eee3f2", border: "#8a5aa8", text: "#432a54" }, // plum
{ bg: "#efe6d7", border: "#8a6b45", text: "#4a3920" }, // bark
```

Change `familyColorMap` to `familyColorMap(families: Family[], mode: "light" | "dark")`, selecting `DARK_PALETTE`/`LIGHT_PALETTE` by `mode` before indexing.

- [ ] **Step 2: Contrast-check the new light pairs (Review Focus item 2)**

Before moving on, compute (or use a contrast-checker tool) the `text`-on-`bg` ratio for all 6 light pairs above and confirm each is ≥ 4.5:1. If any fails, darken that hue's `text` value until it passes, and update the literal in Step 1 to match what you actually verified — the plan's numbers are a starting point, not a substitute for checking.

- [ ] **Step 3: Update the 7 call sites to pass `mode`**

In `DashboardPage.tsx`, `CalendarPage.tsx`, `DocumentsPage.tsx`, `FamilyPage.tsx`, `ParentsPage.tsx`, `ExpensesPage.tsx`, `TasksPage.tsx`: each currently has `const colors = familyColorMap(families);` near the top of the component. Add `const theme = useTheme();` (import `useTheme` from `@mui/material/styles` if not already imported) and change the call to `familyColorMap(families, theme.palette.mode)`.

- [ ] **Step 4: Make `ParentKeyInfo.tsx`'s highlight card mode-aware**

Replace the hardcoded `const KEY_INFO_BG = "#39301a"; const KEY_INFO_BORDER = "#d98a5f";` with a `useTheme()` read and a light/dark pair: dark keeps today's values; light uses `KEY_INFO_BG = "#f5ecd2"` (same gold tint family as the light `gold` garden hue) and `KEY_INFO_BORDER = "#d98a5f"` (clay stays the same literal clay accent in both modes — it's the brand's clay, not a garden hue, and already reads fine on a pale gold background).

- [ ] **Step 5: Make `MarketingPage.tsx`'s local color consts mode-aware**

The file documents (in its own comment, lines ~25-29) that it deliberately re-declares the garden tints locally rather than importing `familyColor.ts`. Keep that pattern, but make each of `clay`/`sage`/`dustyBlue`/`gold`/`plum` (and `primary`/`primaryPressed`) a function of `theme.palette.mode` (read via `useTheme()` where the page component renders) instead of a module-level constant — e.g. `const { clay, sage, dustyBlue, gold, plum, primary, primaryPressed } = useMarketingPalette(theme.palette.mode)`, a small local helper returning the dark literals already in the file for `"dark"` and the Task 4-Step-1 light literals for `"light"`. `MOMENTS` and `FEATURE_CHIPS` (which currently reference `clay`/`sage`/etc. at module scope) move inside the component body or become functions of the resolved palette so they pick up the right mode.

- [ ] **Step 6: Fix `CalendarPage.tsx`'s hardcoded fallback colors**

Line ~233 hardcodes `borderLeft: \`3px solid ${overdue ? "#e0695c" : color?.border ?? "#6fae7c"}\``. Replace `"#e0695c"` with `theme.palette.error.main` and `"#6fae7c"` with a light-mode-safe fallback — since `color?.border` almost always exists in practice (every task has a family color), use the same light/dark `DARK_PALETTE[0].border` / `LIGHT_PALETTE[0].border` sage value as the fallback instead of a bare literal, via a small exported constant from `familyColor.ts` (e.g. `export function defaultBorderColor(mode): string`) rather than duplicating the hex here.

- [ ] **Step 7: Build and manual verification**

Run: `cd frontend && npm run build`.
Toggle to light mode and visually check: Dashboard, Tasks, Expenses, Documents, Parents, Family, Calendar all render their family-tinted headers/chips legibly (no washed-out or invisible text), and the Parents page's "key info" card and the Marketing page's scenario cards look intentional, not broken.

- [ ] **Step 8: Commit**

```bash
git add frontend/src/utils/familyColor.ts frontend/src/components/ParentKeyInfo.tsx frontend/src/pages/MarketingPage.tsx frontend/src/pages/CalendarPage.tsx frontend/src/pages/DashboardPage.tsx frontend/src/pages/TasksPage.tsx frontend/src/pages/ExpensesPage.tsx frontend/src/pages/DocumentsPage.tsx frontend/src/pages/ParentsPage.tsx frontend/src/pages/FamilyPage.tsx
git commit -m "Add light-mode garden palette and make garden-tint consumers mode-aware"
```

---

## Task 5: Typography polish

**Files:**
- Modify: `frontend/src/theme/theme.ts`
- Modify: `frontend/src/pages/DashboardPage.tsx`
- Modify: `frontend/src/pages/ExpensesPage.tsx`
- Modify: `frontend/src/pages/TasksPage.tsx`
- Modify: `frontend/src/pages/CalendarPage.tsx`

**Interfaces:**
- Produces (`theme/theme.ts`): `export const tabularNums = { fontVariantNumeric: "tabular-nums" } as const`.
- Consumes: nothing new.

- [ ] **Step 1: Explicit optical sizing on display headings**

In `buildTheme`'s `typography.h1`/`h2`/`h4` entries (the three Fraunces display sizes), add `fontOpticalSizing: "auto"` alongside the existing `fontFamily`/`fontSize`/`fontWeight`/`lineHeight`/`letterSpacing` keys.

- [ ] **Step 2: Tighten the heading scale**

In the same `typography` block: `h3.lineHeight` 1.25 → 1.2; `h5.lineHeight` 1.3 → 1.25, `h5.letterSpacing` `0` → `"-0.1px"`; `h6.lineHeight` 1.4 → 1.35, `h6.letterSpacing` `0` → `"-0.1px"`. Leave `h1`/`h2`/`h4`/`body1`/`body2`/`caption`/`button` untouched.

- [ ] **Step 3: Add and export `tabularNums`** per the Interfaces signature.

- [ ] **Step 4: Apply `tabularNums` to money/date figures**

Add `sx={tabularNums}` (merging with any existing `sx` on that element) to: `DashboardPage.tsx`'s stat-tile `<Typography variant="h5">` values for open tasks / balance / documents / parents counts; `ExpensesPage.tsx`'s balance-summary amounts and category-total figures; `TasksPage.tsx`'s due-date `Chip` labels; `CalendarPage.tsx`'s day-grid date numbers.

- [ ] **Step 5: Build and manual verification**

Run: `cd frontend && npm run build`.
Visually confirm Fraunces headings still render identically (optical sizing is a no-op change at the sizes already in use — the point is making the intent explicit, not changing appearance), and that money/date figures no longer show proportional-width digit jitter when values change (e.g. toggle an expense amount and watch the digits align).

- [ ] **Step 6: Commit**

```bash
git add frontend/src/theme/theme.ts frontend/src/pages/DashboardPage.tsx frontend/src/pages/ExpensesPage.tsx frontend/src/pages/TasksPage.tsx frontend/src/pages/CalendarPage.tsx
git commit -m "Polish typography: explicit optical sizing, tabular-nums, tightened heading scale"
```

---

## Task 6: Icon map and retrofit

**Files:**
- Create: `frontend/src/theme/icons.ts`
- Modify: `frontend/src/pages/TasksPage.tsx`
- Modify: `frontend/src/pages/DashboardPage.tsx`
- Modify: `frontend/src/pages/ExpensesPage.tsx`
- Modify: `frontend/src/pages/DocumentsPage.tsx`
- Modify: `frontend/src/pages/ParentsPage.tsx`
- Modify: `frontend/src/pages/CalendarPage.tsx`
- Modify: `frontend/src/pages/MarketingPage.tsx`

**Interfaces:**
- Produces (`theme/icons.ts`): `export { default as TaskIcon } from "@mui/icons-material/AssignmentOutlined"`; `export { default as ExpenseIcon } from "@mui/icons-material/AttachMoneyOutlined"`; `export { default as DocumentIcon } from "@mui/icons-material/DescriptionOutlined"`; `export { default as ParentIcon } from "@mui/icons-material/ElderlyOutlined"`; `export { default as CalendarIcon } from "@mui/icons-material/CalendarMonthOutlined"`; `export { default as FamilyIcon } from "@mui/icons-material/GroupsOutlined"`; `export { default as ActivityIcon } from "@mui/icons-material/TimelineOutlined"`.

- [ ] **Step 1: Write `theme/icons.ts`** with the 7 re-exports above, each with a one-line comment naming the resource it stands for.

- [ ] **Step 2: Retrofit resource-context icon usages (not action icons — "add parent", "invite sibling" etc. keep their own action icon)**

  - `TasksPage.tsx`: the `EmptyState` icon and the create-form's empty-filter chip icon (`<AssignmentIcon />`, 2 usages) → `<TaskIcon />`.
  - `DashboardPage.tsx`: the 4 stat-tile icons in `FamilyDashboardBlock` — open tasks (`AssignmentIcon`) → `TaskIcon`; balance (`AttachMoneyIcon`) → `ExpenseIcon`; documents (`DescriptionIcon`) → `DocumentIcon`; parents (`PersonAddAlt1Icon`) → `ParentIcon`. Leave the 3 `ChecklistItem` action icons (`PersonAddAlt1Icon` "Add a parent", `GroupAddIcon` "Invite a sibling", `AssignmentIcon` "Create your first task") as they are — those are actions, not resource labels.
  - `ExpensesPage.tsx`: `EmptyState` icon and empty-filter chip icon (`<AttachMoneyIcon />`, 2 usages) → `<ExpenseIcon />`.
  - `DocumentsPage.tsx`: `EmptyState` icon and empty-filter chip icon (`<InsertDriveFileIcon />`, 2 usages) → `<DocumentIcon />`.
  - `ParentsPage.tsx`: the "No family yet" `EmptyState` (currently `<PersonAddAlt1Icon />`, CTA is "Go to Family") → `<FamilyIcon />`; the "No parents yet" `EmptyState` (currently `<PersonAddAlt1Icon />`) → `<ParentIcon />`.
  - `CalendarPage.tsx`: the `EmptyState` icon (`<CalendarMonthOutlinedIcon />`) → import `CalendarIcon` from `theme/icons` instead of `@mui/icons-material/CalendarMonthOutlined` directly (same visual icon, now sourced from the shared map).
  - `MarketingPage.tsx`: in the `MOMENTS` array, swap `AssignmentIcon` → `TaskIcon`, `AttachMoneyIcon` → `ExpenseIcon`, `InsertDriveFileIcon` → `DocumentIcon`, `NotificationsActiveIcon` → `ActivityIcon` (the 4th moment's own copy is literally about "a simple feed of what's been done" — the Activity resource). In the hero product-preview chips, swap `AssignmentIcon` ("Open" chip) → `TaskIcon` and the `CalendarMonthOutlinedIcon` chip → the shared `CalendarIcon` import.

  For each file, remove the now-unused direct `@mui/icons-material/*` import once nothing in that file references it anymore (check with the remaining grep in Step 3).

- [ ] **Step 3: Verify no orphaned imports**

Run: `cd frontend && npx oxlint` — expect no "unused import" findings introduced by this task.
Run: `grep -rn "AssignmentIcon\|AttachMoneyIcon\b\|InsertDriveFileIcon\|PersonAddAlt1Icon\|NotificationsActiveIcon\|CalendarMonthOutlinedIcon\|DescriptionIcon" frontend/src/pages/TasksPage.tsx frontend/src/pages/DashboardPage.tsx frontend/src/pages/ExpensesPage.tsx frontend/src/pages/DocumentsPage.tsx frontend/src/pages/ParentsPage.tsx frontend/src/pages/CalendarPage.tsx frontend/src/pages/MarketingPage.tsx` and confirm every remaining match is one of the intentionally-kept **action** icons (`PersonAddAlt1Icon` for "Add a parent"/"Invite" buttons) — not a resource-context one.

- [ ] **Step 4: Build and manual verification**

Run: `cd frontend && npm run build`.
Visually confirm the Parents page, Dashboard stat tiles, and Marketing page's 4 "Sound familiar?" moments all render the new outlined icons, and that the Parents-page "No family yet" vs. "No parents yet" empty states now show visibly different icons.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/theme/icons.ts frontend/src/pages/TasksPage.tsx frontend/src/pages/DashboardPage.tsx frontend/src/pages/ExpensesPage.tsx frontend/src/pages/DocumentsPage.tsx frontend/src/pages/ParentsPage.tsx frontend/src/pages/CalendarPage.tsx frontend/src/pages/MarketingPage.tsx
git commit -m "Standardize on one outlined icon per resource via a shared icon map"
```

---

## Task 7: Skeleton loading primitives

**Files:**
- Create: `frontend/src/components/SkeletonTaskRow.tsx`
- Create: `frontend/src/components/SkeletonStatTile.tsx`
- Create: `frontend/src/components/SkeletonFamilyBlock.tsx`
- Create: `frontend/src/components/SkeletonDocumentCard.tsx`

**Interfaces:**
- Consumes: `usePrefersReducedMotion` (Task 1).
- Produces: `export function SkeletonTaskRow()`; `export function SkeletonStatTile()`; `export function SkeletonFamilyBlock()` (composes 4× `SkeletonStatTile` internally); `export function SkeletonDocumentCard()`. None take props — each renders one fixed placeholder shaped like the real layout it mirrors; callers render as many as they need in a loop.

- [ ] **Step 1: Implement `SkeletonTaskRow`**

Mirrors `TasksPage.tsx`'s real task `ListItem`: a `ListItem` containing a `Stack direction="row"` with a 36px circular `Skeleton`, a text-width `Skeleton` (title, ~40% width) followed by two small rounded `Skeleton`s (~60×20, standing in for chips), and a trailing rectangular `Skeleton` (~140×32, standing in for the status `Select`). Every `Skeleton` gets `animation={usePrefersReducedMotion() ? false : "wave"}`.

- [ ] **Step 2: Implement `SkeletonStatTile`**

Mirrors `DashboardPage.tsx`'s stat tile: `Stack direction="row"` with a 20px circular `Skeleton` (icon) and a `Box` containing a small-width `Skeleton` (label) above a larger-width `Skeleton` (the number), same reduced-motion handling.

- [ ] **Step 3: Implement `SkeletonFamilyBlock`**

Mirrors `FamilySection.tsx`'s header + stat-grid body: a `Paper` with a tinted-looking header row (28px circular `Skeleton` + a medium text `Skeleton` standing in for the family name), then a `Grid` of 4 `SkeletonStatTile`s (reusing the Step 2 component), a `Divider`, and 2-3 short full-width `Skeleton`s standing in for activity rows.

- [ ] **Step 4: Implement `SkeletonDocumentCard`**

A flex row (usable inside the current `List`-based Documents layout, and reusable later if Documents gains a card grid): a 40×40 rounded `Skeleton` (file icon), a text `Skeleton` (filename, ~50% width), and two small rounded `Skeleton`s (chips).

- [ ] **Step 5: Manual verification**

Temporarily render each skeleton (e.g. in a scratch route, or inline during Task 8's styleguide build) next to its real counterpart and confirm the proportions read as "the same shape, loading" rather than a generic unrelated placeholder. With reduced-motion emulation ON, confirm the shimmer sweep is gone (MUI's `animation={false}` renders a static gray block, not a frozen-mid-sweep gradient).

- [ ] **Step 6: Commit**

```bash
git add frontend/src/components/SkeletonTaskRow.tsx frontend/src/components/SkeletonStatTile.tsx frontend/src/components/SkeletonFamilyBlock.tsx frontend/src/components/SkeletonDocumentCard.tsx
git commit -m "Add layout-matching skeleton loading primitives"
```

---

## Task 8: Hidden `/styleguide` dev route

**Files:**
- Create: `frontend/src/pages/StyleguidePage.tsx`
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: everything from Tasks 1-7 (`theme/motion.ts`, `theme/elevation.ts`, `theme/colors.ts`, `theme/icons.ts`, the 4 skeleton components, `ThemeToggleButton`, `tabularNums`).
- Produces: `export function StyleguidePage()`.

- [ ] **Step 1: Gate the route in `App.tsx`**

Add `{import.meta.env.DEV && <Route path="/styleguide" element={<StyleguidePage />} />}` as a top-level `<Route>` (sibling of `/`, `/login`, `/signup` — outside `ProtectedRoute`/`Layout`, since this is a standalone review page, not part of the authenticated shell).

- [ ] **Step 2: Build `StyleguidePage`**

A single scrollable page (own minimal header, not the app `Layout`) with a `ThemeToggleButton` pinned at the top, and these sections in order:
1. **Colors** — swatches for every key in the current mode's `ThemeColors` (from `theme/colors.ts`) plus the 6 garden-palette entries (from `familyColor.ts`'s palette for the current mode), each swatch labeled with its token name and hex value.
2. **Typography** — one rendered line per `typography` variant (`h1`/`h2`/`h3`/`h4`/`h5`/`h6`/`body1`/`body2`/`caption`/`button`) using the sample copy `"Know who's doing what for Mom this week."`, plus one row demonstrating `tabularNums` on a money figure and a date.
3. **Elevation & surfaces** — 3 `Paper`s showing `elevationShadow(mode, 1)` / `elevationShadow(mode, 2)` / flat, plus one panel using `glassSurfaceSx(mode)` over a busy colorful backdrop, plus one card demonstrating `interactiveCardSx(mode)` (hover it to see the effect).
4. **Motion** — one button per variant (`fadeRise`, `scaleIn`, `staggerChildren` + `listItem`) that replays the animation on click via a `key`-remount, each wrapped with `withReducedMotion(variant, usePrefersReducedMotion())`, with a visible line of text reporting the current `usePrefersReducedMotion()` value.
5. **Skeletons** — one of each: `SkeletonTaskRow`, `SkeletonStatTile`, `SkeletonFamilyBlock`, `SkeletonDocumentCard`.
6. **Icons** — the 7 resource icons from `theme/icons.ts`, each labeled with its resource name.

- [ ] **Step 3: Verify the dev-only gate actually excludes the route from production**

Run: `cd frontend && npm run build && npm run preview`.
Visit `<preview-url>/styleguide` and confirm it renders the app's `NotFoundPage` (the catch-all route), not the styleguide — proving the route genuinely isn't compiled into the production bundle, not just hidden from nav. This is the Review Focus item 4 check.

- [ ] **Step 4: Screenshot both themes**

Run: `npm run dev`, visit `http://localhost:5173/styleguide` (confirm the dev port — check `vite.config.ts`/terminal output), toggle to dark and capture a full-page screenshot, toggle to light and capture another. Save both under `docs/screenshots/styleguide/` (e.g. `styleguide-dark.png`, `styleguide-light.png`).

- [ ] **Step 5: Commit**

```bash
git add frontend/src/pages/StyleguidePage.tsx frontend/src/App.tsx docs/screenshots/styleguide/
git commit -m "Add hidden dev-only /styleguide route"
```

---

## Task 9: DESIGN.md documentation update

**Files:**
- Modify: `DESIGN.md`

**Interfaces:**
- Consumes: the final literal values chosen in Tasks 1-7 (copy the ones actually committed, including any contrast-driven adjustments from Task 4 Step 2).

- [ ] **Step 1: Add a "Motion" section** (after "Elevation & Depth") documenting `motionDuration`/`motionEase` values, the 4 named variants, and the exact "when motion is allowed / not allowed" rule from Global Constraints above — replacing the old "Known Gaps" bullet about animation timings being limited to the marketing hero.

- [ ] **Step 2: Update the "Elevation & Depth" table** to show both dark and light shadow values per tier, plus a new row for the glass surface, plus a short note on the interactive-card hover/press pattern.

- [ ] **Step 3: Add a "Light theme" section** (near "Colors") with the full `lightColors` table (same shape as the existing dark `colors:` front-matter block) and the light garden palette table, and **remove** the "Dark is the only theme" bullet from "Known Gaps," replacing it with a short note that the toggle persists to `localStorage` and defaults to system preference.

- [ ] **Step 4: Add an "Iconography" section** documenting the Outlined-vs-Rounded decision and justification (from Global Constraints) and the 7-resource table (resource → icon name).

- [ ] **Step 5: Update "Typography"** — add the `fontOpticalSizing: auto` note, the `tabular-nums` rule for money/date figures, and the tightened `h3`/`h5`/`h6` line-height/letter-spacing values from Task 5.

- [ ] **Step 6: Commit**

```bash
git add DESIGN.md
git commit -m "Document design system v2: motion, elevation, light theme, icons, typography"
```

---

## Task 10: Full verification pass

**Files:** none (verification only).

- [ ] **Step 1: Backend tests (unaffected, sanity check)**

Run: `make test` from the repo root. Expect: unchanged pass (this phase touched no backend code).

- [ ] **Step 2: Frontend build, typecheck, and lint**

Run: `cd frontend && npm run build && npm run lint`. Expect: both succeed with no new warnings.

- [ ] **Step 3: Final hardcoded-hex sweep (Review Focus item 5)**

Run: `grep -rEn "#[0-9a-fA-F]{6}" frontend/src --include="*.tsx" --include="*.ts"`. Confirm every remaining match is one of: `theme/colors.ts` (the two palette tables, intentional), `familyColor.ts` (the two garden-palette arrays, intentional), `Logo.tsx` (fixed brand-color variant, intentional per DESIGN.md), `index.css`/print-specific rules (intentional, ink-saving print override), or `theme/elevation.ts`'s shadow/glass rgba literals (intentional). Anything else is a leftover to fix before finishing.

- [ ] **Step 4: Screenshot sweep in both themes**

Using a small Playwright script (`npx playwright screenshot --viewport-size=<w>,<h> <url> <out>.png`, installing the browser on demand with `npx playwright install chromium` if needed — do not rely on the browser tool's resize for the 390px shots), capture, at both 1440×900 and 390×844, in both themes (toggle via the app's own control, or by pre-seeding `localStorage.caretree-theme-mode` before navigation in the script): `/`, `/login`, `/signup`, `/styleguide`, and — logged into the seeded test family from Phase 0 — `/app`, `/tasks`, `/expenses`, `/documents`, `/parents`, `/calendar`, `/family`. Save under `docs/screenshots/phase2/` with names like `<route>-<theme>-<width>.png`.

- [ ] **Step 5: Picky-product-designer self-review**

Look at the full screenshot set with fresh eyes. Identify the top 3 issues (contrast, spacing, a light-mode surface that reads flat/washed-out, an icon that looks out of place, etc.) and fix them before reporting done — per the Standing Preamble's own requirement.

- [ ] **Step 6: Report**

Summarize: what changed, the final screenshot locations, any of the Review Focus items that turned up a real issue and how it was fixed, and anything not verifiable in this environment (e.g. if Playwright's browser download is blocked, say so explicitly rather than claiming the screenshots exist).

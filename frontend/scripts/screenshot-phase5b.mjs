#!/usr/bin/env node
// Phase 5b (marketing header + hero) verification screenshots: the hero at
// 1440, 768 and 390 (signed out), the preview's final state under
// prefers-reduced-motion at 1440 and 390, the scrolled "glass" header at
// 1440 and 390, and the open mobile nav panel at 390 — each in both
// themes. Requires the dev server already running at <baseUrl>.
//
// Usage: node scripts/screenshot-phase5b.mjs <baseUrl> <outDir>

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const [baseUrl, outDir] = process.argv.slice(2);
const WIDTHS = [1440, 768, 390];
const THEMES = ["dark", "light"];

// Only these widths get the reduced-motion / scrolled-header captures;
// 768 is hero-only.
const EXTRA_WIDTHS = new Set([1440, 390]);

// Freezes "today" for the preview's due-date chips, so every run shows the
// same dates. `setFixedTime` only overrides Date.now()/new Date() and
// leaves the loop's own setTimeout timers running — see
// https://playwright.dev/docs/api/class-clock#clock-set-fixed-time. It
// persists across reload()s, so this is only ever called once per context.
const FIXED_NOW = "2026-12-29T12:00:00.000Z";

const ACTIVITY_SETTLE_MS = 500;
const TRANSITION_SETTLE_MS = 400;
const MAX_PAUSE_ATTEMPTS = 3;

function heightFor(width) {
  return width <= 480 ? 844 : 900;
}

async function waitForFonts(page) {
  await page.evaluate(() => document.fonts.ready);
}

// scrollWidth/clientWidth can differ by a stray subpixel under some DPRs
// without an actual overflow, hence the 1px tolerance.
async function assertNoHorizontalScroll(page, label, violations) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  if (scrollWidth > clientWidth + 1) {
    violations.push(`${label}: scrollWidth ${scrollWidth} > clientWidth ${clientWidth}`);
    console.error(`HORIZONTAL SCROLL at ${label}: ${scrollWidth} > ${clientWidth}`);
  }
}

// Resolves once the vignette has actually mounted (not Suspense's
// VignetteFrame fallback, which never carries this role/label) and painted
// its first task row.
async function waitForVignetteRendered(page) {
  const group = page.getByRole("group", { name: "Product preview: the Marsh family" });
  await group.waitFor({ state: "visible", timeout: 15000 });
  await group.getByText("Refill metformin").waitFor({ state: "visible", timeout: 15000 });
  return group;
}

// Whether the loop's last step (Sarah's upload line, the only signal in the
// DOM for which step is current) is showing right now, scoped to the
// preview so it can't match anything else on the page.
async function isFinishedStepShowing(group) {
  const line = group.locator("li").filter({ hasText: "uploaded" });
  return (await line.getAttribute("aria-hidden")) === "false";
}

async function waitForFinishedStep(page, group) {
  const root = await group.elementHandle();
  try {
    await page.waitForFunction(
      (el) => {
        const item = [...el.querySelectorAll("li")].find((li) => li.textContent?.includes("uploaded"));
        return item?.getAttribute("aria-hidden") === "false";
      },
      root,
      { timeout: 20000 },
    );
  } finally {
    await root.dispose();
  }
  // Lets the line's own opacity/transform transition finish before anything
  // depends on its settled position.
  await page.waitForTimeout(ACTIVITY_SETTLE_MS);
}

// The finished step holds for 4.5s before the loop wraps back to its start,
// so a click that lands late can miss it. Pauses, then confirms the line is
// still showing; if the loop wrapped first, resumes and waits for the step
// to come back around, up to MAX_PAUSE_ATTEMPTS times.
async function pauseOnFinishedStep(page, group, tag) {
  for (let attempt = 1; attempt <= MAX_PAUSE_ATTEMPTS; attempt++) {
    await waitForFinishedStep(page, group);
    await page.getByRole("button", { name: "Pause preview" }).click();
    if (await isFinishedStepShowing(group)) return;
    await page.getByRole("button", { name: "Play preview" }).click();
  }
  throw new Error(`${tag}: could not pause the preview on its finished step after ${MAX_PAUSE_ATTEMPTS} attempts`);
}

// Moves the pointer and keyboard focus off the preview so neither shows up
// as a stray hover/focus ring in the capture.
async function stepAway(page) {
  await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : null));
  await page.mouse.move(0, 0);
}

async function run() {
  if (!baseUrl || !outDir) {
    console.error("Usage: node scripts/screenshot-phase5b.mjs <baseUrl> <outDir>");
    process.exit(1);
  }

  await mkdir(outDir, { recursive: true });
  // The default headless shell draws text sharply through the header's
  // backdrop-filter blur; real Chrome (and the new headless mode) blur it.
  const browser = await chromium.launch({ channel: "chromium" });

  const consoleErrors = [];
  const horizontalScrollViolations = [];

  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      const tag = `${theme}-${width}`;
      const isMobileDevice = width === 390;
      const context = await browser.newContext({
        viewport: { width, height: heightFor(width) },
        // The fixture's due dates are computed from the local calendar day,
        // so this pins that to a fixed zone regardless of the host machine.
        timezoneId: "UTC",
        ...(isMobileDevice ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}),
      });
      await context.addInitScript((mode) => {
        window.localStorage.setItem("caretree-theme-mode", mode);
      }, theme);

      const page = await context.newPage();
      page.on("console", (msg) => {
        if (msg.type() === "error") {
          const text = `${tag}: ${msg.text()}`;
          consoleErrors.push(text);
          console.error("CONSOLE ERROR", text);
        }
      });
      page.on("pageerror", (err) => {
        const text = `${tag}: ${err.message}`;
        consoleErrors.push(text);
        console.error("PAGE ERROR", text);
      });

      await page.clock.setFixedTime(FIXED_NOW);

      // 1. The hero, signed out. At 1440 and 768 the preview is already
      // on screen without scrolling (two-column at 1440; at 768 it's
      // stacked below the text but tall enough to clear the 30% visible
      // threshold at the top of the page). At 390 it's stacked below the
      // fold, so that gets a "top of page" shot first — the headline as a
      // phone visitor first sees it — then a second shot once the preview
      // itself is scrolled into view.
      await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
      await waitForFonts(page);
      await assertNoHorizontalScroll(page, `${tag} hero load`, horizontalScrollViolations);

      if (width === 390) {
        await page.screenshot({ path: path.join(outDir, `hero-top-${tag}.png`) });
      }

      const vignetteGroup = await waitForVignetteRendered(page);
      if (width === 390) {
        await vignetteGroup.scrollIntoViewIfNeeded();
      }
      await pauseOnFinishedStep(page, vignetteGroup, tag);
      await stepAway(page);
      // The pause button's own tooltip needs a moment to fade out after
      // the pointer leaves it, or it's still visible in the capture.
      await page.waitForTimeout(TRANSITION_SETTLE_MS);
      await assertNoHorizontalScroll(page, `${tag} hero preview`, horizontalScrollViolations);
      await page.screenshot({ path: path.join(outDir, `hero-${tag}.png`) });
      console.log(`done: hero ${tag}`);

      if (!EXTRA_WIDTHS.has(width)) {
        console.log(`done: ${tag} (hero only)`);
        await context.close();
        continue;
      }

      // 2. The preview's final state under prefers-reduced-motion: reduce
      // — no loop, no pause button (HeroVignette hides it), just the
      // last step shown statically.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.reload({ waitUntil: "networkidle" });
      await waitForFonts(page);
      await assertNoHorizontalScroll(page, `${tag} reduced-motion load`, horizontalScrollViolations);

      const reducedGroup = await waitForVignetteRendered(page);
      if (width === 390) {
        await reducedGroup.scrollIntoViewIfNeeded();
      }
      await page.mouse.move(0, 0);
      await assertNoHorizontalScroll(page, `${tag} reduced-motion preview`, horizontalScrollViolations);
      await page.screenshot({ path: path.join(outDir, `vignette-reduced-motion-${tag}.png`) });
      console.log(`done: vignette-reduced-motion ${tag}`);

      // Back to normal motion and a fresh load for the remaining, unrelated
      // captures below.
      await page.emulateMedia({ reducedMotion: null });
      await page.reload({ waitUntil: "networkidle" });
      await waitForFonts(page);
      await assertNoHorizontalScroll(page, `${tag} post-reload`, horizontalScrollViolations);

      // 3. The header scrolled, showing the glass.
      await page.evaluate(() => window.scrollTo(0, 600));
      await page.waitForTimeout(TRANSITION_SETTLE_MS);
      await assertNoHorizontalScroll(page, `${tag} header scrolled`, horizontalScrollViolations);
      await page.screenshot({ path: path.join(outDir, `header-scrolled-${tag}.png`) });
      console.log(`done: header-scrolled ${tag}`);

      // 4. The open mobile nav panel, 390 only.
      if (width === 390) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(TRANSITION_SETTLE_MS);
        await page.getByRole("button", { name: "Open menu" }).click();
        // Otherwise the pointer is left resting on the now-"Close menu"
        // button, and its tooltip shows up in the capture.
        await page.mouse.move(0, 0);
        await page.waitForTimeout(TRANSITION_SETTLE_MS);
        await assertNoHorizontalScroll(page, `${tag} mobile menu`, horizontalScrollViolations);
        await page.screenshot({ path: path.join(outDir, `mobile-menu-${tag}.png`) });
        console.log(`done: mobile-menu ${tag}`);
      }

      console.log(`done: ${tag}`);
      await context.close();
    }
  }

  await browser.close();

  if (consoleErrors.length > 0 || horizontalScrollViolations.length > 0) {
    console.error("\nFAILED:");
    for (const err of consoleErrors) console.error(`  console error: ${err}`);
    for (const violation of horizontalScrollViolations) console.error(`  horizontal scroll: ${violation}`);
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

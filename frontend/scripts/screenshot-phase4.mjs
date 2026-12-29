#!/usr/bin/env node
// Phase 4 (demo mode) verification screenshots: marketing hero + login CTA,
// each of the 5 guided-tour steps, the persistent demo banner, the convert
// dialog, and the post-convert empty dashboard — both themes, 1440px and
// 390px. Starts a fresh demo session per theme/width iteration (each gets
// its own browser context, so this is safe to repeat) and converts it at
// the end of the iteration to capture the post-convert empty state.
//
// Usage: node scripts/screenshot-phase4.mjs <baseUrl> <outDir>

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const [baseUrl, outDir] = process.argv.slice(2);
const WIDTHS = [1440, 390];
const THEMES = ["dark", "light"];
const TOUR_STEP_COUNT = 5;

function convertEmail(theme, width) {
  return `demo-convert-${Date.now()}-${theme}-${width}@example.com`;
}

async function run() {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();

  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      const height = width <= 480 ? 844 : 900;
      const context = await browser.newContext({ viewport: { width, height } });
      await context.addInitScript((mode) => {
        window.localStorage.setItem("caretree-theme-mode", mode);
      }, theme);
      const page = await context.newPage();

      const tag = `${theme}-${width}`;

      // 1. Marketing hero with "Try the live demo" CTA (fresh, unauthenticated).
      await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(outDir, `marketing-hero-${tag}.png`) });

      // 2. Login page with the same CTA.
      await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(outDir, `login-demo-cta-${tag}.png`) });

      // 3. Start the demo — load-bearing for everything after it in this
      // iteration, so let a failure here abort the whole iteration loudly
      // rather than silently producing a run of missing screenshots.
      await page.getByRole("button", { name: "Try the live demo" }).click();
      await page.waitForURL(/\/app/, { timeout: 15000 });
      await page.waitForTimeout(500);

      // 4. The guided tour — 5 steps, each a role="region" callout with an
      // aria-label like "Guided tour, step N of 5" (DemoTour.tsx). Also
      // load-bearing: a missing step here means the tour/banner sequencing
      // this script depends on is broken, so let it throw.
      for (let step = 1; step <= TOUR_STEP_COUNT; step++) {
        await page.waitForSelector(
          `[role="region"][aria-label="Guided tour, step ${step} of ${TOUR_STEP_COUNT}"]`,
          { timeout: 10000 },
        );
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(outDir, `tour-step-${step}-${tag}.png`) });
        // Step 5's button reads "Done exploring" instead of "Next" and
        // finishes the tour.
        await page.getByRole("button", { name: /^(Next|Done exploring)$/ }).click();
        await page.waitForTimeout(400);
      }
      // Let the tour's exit animation finish and the dashboard settle.
      await page.waitForTimeout(500);

      // 5. The persistent demo banner, now the only overlay-ish chrome left.
      try {
        await page.goto(`${baseUrl}/app`, { waitUntil: "networkidle" });
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(outDir, `demo-banner-${tag}.png`) });
      } catch (err) {
        console.log("demo-banner skipped:", err.message.split("\n")[0]);
      }

      // 6. The convert dialog, opened from the banner's "Create your own
      // account" link.
      try {
        await page
          .getByRole("button", { name: /Create your own account/ })
          .click({ timeout: 5000 });
        await page.waitForSelector('[role="dialog"]', { timeout: 5000 });
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(outDir, `convert-dialog-${tag}.png`) });
      } catch (err) {
        console.log("convert-dialog skipped:", err.message.split("\n")[0]);
      }

      // 7. Fill and submit the convert form, then screenshot the resulting
      // post-convert empty-state dashboard (conversion doesn't carry the
      // seeded sample data forward, so this is the same create/join-family
      // empty state a brand-new signup sees).
      try {
        const email = convertEmail(theme, width);
        await page.getByLabel("First name").fill("Dana", { timeout: 5000 });
        await page.getByLabel("Last name").fill("Convert", { timeout: 5000 });
        await page.getByLabel("Email").fill(email, { timeout: 5000 });
        await page.getByLabel("Password").fill("ConvertMe12345!", { timeout: 5000 });
        await page.getByRole("button", { name: "Create account" }).click({ timeout: 5000 });
        // Dialog closes and the banner disappears once is_demo flips to
        // false — wait for the banner's own text to go away rather than a
        // fixed delay.
        await page
          .waitForSelector("text=exploring a sample family", { state: "detached", timeout: 10000 })
          .catch(() => {});
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(outDir, `post-convert-empty-${tag}.png`) });
      } catch (err) {
        console.log("post-convert-empty skipped:", err.message.split("\n")[0]);
      }

      console.log(`done: ${tag}`);
      await context.close();
    }
  }

  await browser.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

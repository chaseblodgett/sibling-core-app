#!/usr/bin/env node
// Phase 3b verification screenshots: quick-add open, palette with results,
// palette empty state, shortcuts sheet — both themes, 1440px and 390px.
// Signs up a fresh throwaway account and creates a family so there's
// real data to populate the palette's "Recent" group.
//
// Usage: node scripts/screenshot-phase3b.mjs <baseUrl> <outDir>

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const [baseUrl, outDir] = process.argv.slice(2);
const WIDTHS = [1440, 390];
const THEMES = ["dark", "light"];

function randomEmail() {
  return `phase3b-verify-${Date.now()}@example.com`;
}

async function signUpAndSetUp(page, email, password) {
  await page.goto(`${baseUrl}/signup`);
  await page.getByLabel("First name").fill("Ada");
  await page.getByLabel("Last name").fill("Tester");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.waitForURL(/\/app/, { timeout: 15000 });

  // Create a family so the create dialogs, roster, and recent-items group
  // all have something real to work with.
  await page.getByLabel("Family name").fill("The Testers");
  await page.getByRole("button", { name: "Create family" }).click();
  await page.waitForSelector("text=is ready to go", { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(500);

  // Seed a task via quick-add itself, so the palette's Recent group and
  // the dialogs' own lists aren't empty in screenshots.
  await page.goto(`${baseUrl}/app`);
  await page.waitForTimeout(500);
  try {
    await page.getByRole("button", { name: "Quick add" }).first().click({ timeout: 5000 });
    await page.waitForTimeout(200);
    await page.getByRole("menuitem", { name: /Task/i }).click({ timeout: 5000 });
    await page.waitForTimeout(300);
    await page.getByLabel("Title").fill("Pick up prescription refill", { timeout: 5000 });
    await page.getByRole("button", { name: "Create" }).click({ timeout: 5000 });
    await page.waitForTimeout(600);
  } catch (err) {
    console.log("seed-task skipped:", err.message.split("\n")[0]);
    await page.keyboard.press("Escape").catch(() => {});
  }
}

async function run() {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();
  const email = randomEmail();
  const password = "Testing12345!";

  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      const height = width <= 480 ? 844 : 900;
      const isMobile = width <= 480;
      const context = await browser.newContext({ viewport: { width, height } });
      await context.addInitScript((mode) => {
        window.localStorage.setItem("caretree-theme-mode", mode);
      }, theme);
      const page = await context.newPage();

      if (theme === THEMES[0] && width === WIDTHS[0]) {
        // Only need to sign up once; reuse the same account/context data
        // for every subsequent theme/width combo by logging in again.
        await signUpAndSetUp(page, email, password);
      } else {
        await page.goto(`${baseUrl}/login`);
        await page.getByLabel("Email").fill(email);
        await page.getByLabel("Password").fill(password);
        await page.getByRole("button", { name: "Log in" }).click();
        await page.waitForURL(/\/app/, { timeout: 10000 }).catch(() => {});
      }

      await page.goto(`${baseUrl}/app`, { waitUntil: "networkidle" });
      await page.waitForTimeout(400);

      const tag = `${theme}-${width}`;

      // 1. Quick-add open (sidebar "+ New" menu on desktop, FAB menu on mobile)
      if (isMobile) {
        await page.getByRole("button", { name: "Quick add" }).click();
      } else {
        await page.getByRole("button", { name: "Quick add" }).click();
      }
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(outDir, `quick-add-menu-${tag}.png`) });
      // Select "Task" to show the actual create dialog too.
      await page.getByRole("menuitem", { name: /Task/i }).click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(outDir, `quick-add-dialog-${tag}.png`) });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);

      // 2. Command palette with results (desktop only has the sidebar Search
      // row, but the global shortcut works at any width)
      await page.keyboard.press(process.platform === "darwin" ? "Meta+k" : "Control+k");
      await page.waitForTimeout(300);
      await page.keyboard.type("task");
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(outDir, `palette-results-${tag}.png`) });

      // 3. Palette empty state
      await page.getByRole("combobox").fill("");
      await page.keyboard.type("zzzzzznomatch");
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(outDir, `palette-empty-${tag}.png`) });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);

      // 4. Shortcuts sheet
      await page.keyboard.press("Shift+?");
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(outDir, `shortcuts-sheet-${tag}.png`) });
      await page.keyboard.press("Escape");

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

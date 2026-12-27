#!/usr/bin/env node
// Screenshots app routes at given viewport widths and theme modes, logged
// in with a test account when needed. Used for Phase 2 design-system-v2
// verification (see docs/superpowers/plans/2026-12-26-design-system-v2.md).
//
// Usage:
//   node scripts/screenshot.mjs <baseUrl> <outDir> [--login email password] [--routes a,b,c] [--widths 1440,390] [--themes dark,light]

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

function parseArgs(argv) {
  const [baseUrl, outDir, ...rest] = argv;
  const opts = { baseUrl, outDir, routes: ["/"], widths: [1440], themes: ["dark"], login: null };
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "--login") {
      opts.login = { email: rest[i + 1], password: rest[i + 2] };
      i += 2;
    } else if (rest[i] === "--routes") {
      opts.routes = rest[++i].split(",");
    } else if (rest[i] === "--widths") {
      opts.widths = rest[++i].split(",").map(Number);
    } else if (rest[i] === "--themes") {
      opts.themes = rest[++i].split(",");
    }
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  await mkdir(opts.outDir, { recursive: true });

  const browser = await chromium.launch();

  for (const theme of opts.themes) {
    for (const width of opts.widths) {
      const height = width <= 480 ? 844 : 900;
      const context = await browser.newContext({ viewport: { width, height } });
      await context.addInitScript((mode) => {
        window.localStorage.setItem("caretree-theme-mode", mode);
      }, theme);
      const page = await context.newPage();

      if (opts.login) {
        await page.goto(`${opts.baseUrl}/login`);
        await page.getByLabel("Email").fill(opts.login.email);
        await page.getByLabel("Password").fill(opts.login.password);
        await page.getByRole("button", { name: "Log in" }).click();
        await page.waitForURL(/\/app/, { timeout: 10000 }).catch(() => {});
      }

      for (const route of opts.routes) {
        await page.goto(`${opts.baseUrl}${route}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(300);
        const routeName = route === "/" ? "home" : route.replace(/^\//, "").replace(/\//g, "-");
        const file = path.join(opts.outDir, `${routeName}-${theme}-${width}.png`);
        await page.screenshot({ path: file, fullPage: true });
        console.log(`wrote ${file}`);
      }
      await context.close();
    }
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

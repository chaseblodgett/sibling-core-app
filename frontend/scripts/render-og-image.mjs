#!/usr/bin/env node
// Renders the social card (the image a link preview shows) to
// public/og-image.png, 1200x630. Captures the marketing hero's real app
// window from the running site, in its reduced-motion final state, puts it
// in scripts/og-card/card.html, and screenshots that page. Also writes a
// 500px-wide copy, about the size a chat app shows it, to check that it
// still reads. Needs the site running at <baseUrl> (a production preview
// is best) and nothing else: no login, no demo.
//
// Usage:
//   node scripts/render-og-image.mjs <baseUrl>

import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const CARD_URL = pathToFileURL(path.join(scriptsDir, "og-card/card.html")).href;
const OUT_PATH = path.join(scriptsDir, "../public/og-image.png");
const PREVIEW_PATH = path.join(scriptsDir, "../../docs/screenshots/phase-5e/og-image-500.png");

const CARD = { width: 1200, height: 630 };
const PREVIEW = { width: 500, height: 262 };
const MAX_BYTES = 1024 * 1024;

// The window's dates count from "today", so the clock is frozen to the same
// instant as the phase screenshots and every run gives the same image.
const FIXED_NOW = "2026-12-29T12:00:00.000Z";

// A width where the hero's window is narrow (so its text comes out large on
// the card) but no task title needs more than two lines.
const SITE_VIEWPORT = { width: 970, height: 900 };

// More than twice the pixels it's shown at, so it scales down cleanly. A
// whole number, because borders land between pixels at a fractional scale
// and then come out slightly different from one run to the next.
const CAPTURE_SCALE = 3;

async function waitForFonts(page) {
  await page.evaluate(() => document.fonts.ready);
}

function heroFrame(page) {
  return page.getByRole("group", { name: "Product preview: the Marsh family" }).locator("> .MuiPaper-root");
}

async function openSite(browser, baseUrl) {
  const page = await browser.newPage({
    viewport: SITE_VIEWPORT,
    deviceScaleFactor: CAPTURE_SCALE,
    reducedMotion: "reduce",
    timezoneId: "UTC",
    locale: "en-US",
  });
  await page.addInitScript(() => window.localStorage.setItem("caretree-theme-mode", "dark"));
  await page.clock.setFixedTime(FIXED_NOW);
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await waitForFonts(page);
  // The final state: the first task is done and the copay is in.
  await heroFrame(page).getByRole("checkbox", { name: "Refill metformin", checked: true }).waitFor();
  return page;
}

// The window's width and corner radius, and where the gap between the
// expense and the activity starts and ends, all in the site's own px from
// the window's top left.
async function measureWindow(page) {
  const measured = await heroFrame(page).evaluate((frame) => {
    const top = frame.getBoundingClientRect().top;
    const sections = [...(frame.children[1]?.children ?? [])];
    const [, expense, activity] = sections;
    const firstLine = activity?.querySelector("li p, li span");
    // Tasks, an expense, then the activity list: anything else and the gap
    // below would be measured in the wrong place.
    if (sections.length !== 3 || !/\$\d/.test(expense.textContent) || !firstLine) return null;
    return {
      width: frame.getBoundingClientRect().width,
      radius: parseFloat(getComputedStyle(frame).borderRadius),
      gapStart: expense.getBoundingClientRect().bottom - top,
      gapEnd: firstLine.getBoundingClientRect().top - top,
    };
  });
  if (!measured) {
    throw new Error(
      "hero layout changed: expected the app window to hold tasks, an expense and an activity list, " +
        "so measureWindow in this script needs updating",
    );
  }
  return measured;
}

async function run(baseUrl) {
  // Drawn on the CPU: with the GPU, a few corner pixels can change from run
  // to run.
  const browser = await chromium.launch({ channel: "chromium", args: ["--disable-gpu"] });
  try {
    const card = await browser.newPage({ viewport: CARD, deviceScaleFactor: 1 });
    await card.goto(CARD_URL);
    const slot = await card.locator("#window").evaluate((img) => {
      const { top, width } = img.getBoundingClientRect();
      return { top, width };
    });

    const site = await openSite(browser, baseUrl);
    const appWindow = await measureWindow(site);
    const scale = slot.width / appWindow.width;

    // The window runs off the bottom of the card. That edge belongs in the
    // gap under the expense, never through a line of text.
    const cut = (CARD.height - slot.top) / scale;
    if (cut <= appWindow.gapStart || cut >= appWindow.gapEnd) {
      throw new Error(
        `the card's bottom edge cuts the window at ${cut.toFixed(1)}px, outside its gap ` +
          `(${appWindow.gapStart.toFixed(1)}-${appWindow.gapEnd.toFixed(1)}px): adjust --window-top in card.html`,
      );
    }

    const capture = await heroFrame(site).screenshot();
    await site.close();

    await card.locator("#window").evaluate(
      async (img, { src, radius }) => {
        img.style.setProperty("--window-radius", `${radius}px`);
        img.src = src;
        await img.decode();
      },
      { src: `data:image/png;base64,${capture.toString("base64")}`, radius: appWindow.radius * scale },
    );
    await waitForFonts(card);
    const missingFonts = await card.evaluate(() =>
      [...document.fonts].filter((font) => font.status !== "loaded").map((font) => font.family),
    );
    if (missingFonts.length > 0) throw new Error(`fonts not loaded: ${missingFonts.join(", ")}`);

    // Checked before it's written, so a bad render never replaces the
    // committed image.
    const png = await card.screenshot();
    if (png.length >= MAX_BYTES) throw new Error(`og-image.png would be ${png.length} bytes, over the 1MB limit`);
    await writeFile(OUT_PATH, png);
    console.log(`og-image.png: ${CARD.width}x${CARD.height}, ${Math.round(png.length / 1024)} KB, window at ${scale.toFixed(2)}x`);

    await mkdir(path.dirname(PREVIEW_PATH), { recursive: true });
    const preview = await browser.newPage({ viewport: PREVIEW, deviceScaleFactor: 1 });
    await preview.setContent(
      `<body style="margin:0"><img style="display:block;width:100vw;height:100vh;object-fit:cover" src="data:image/png;base64,${png.toString("base64")}"></body>`,
    );
    await preview.locator("img").evaluate((img) => img.decode());
    await preview.screenshot({ path: PREVIEW_PATH });
    console.log(`og-image-500.png: ${PREVIEW.width}x${PREVIEW.height}`);
  } finally {
    await browser.close();
  }
}

const [baseUrl] = process.argv.slice(2);
if (!baseUrl) {
  console.error("Usage: node scripts/render-og-image.mjs <baseUrl>");
  process.exit(1);
}
run(baseUrl).catch((err) => {
  console.error(err);
  process.exit(1);
});

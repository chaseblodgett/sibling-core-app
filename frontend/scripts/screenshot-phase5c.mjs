#!/usr/bin/env node
// Phase 5c (the marketing sections after the hero) verification
// screenshots: the full page at 1440 and 390, each new section alone at
// both widths (the chat in its arrived and resolved states, each tour
// feature and the tour as a whole where that's still readable,
// demo-break, fairness, emergency-card, how-it-works), and the chat
// section's reduced-motion fallback — each in both themes. Requires the
// dev server already running at <baseUrl>.
//
// --record writes PNG frames of the chat turning into the list, and when
// each was taken, for a GIF.
//
// Usage:
//   node scripts/screenshot-phase5c.mjs <baseUrl> <outDir>
//   node scripts/screenshot-phase5c.mjs --record <baseUrl> <framesDir> <light|dark>

import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const WIDTHS = [1440, 390];
const THEMES = ["dark", "light"];

// Same instant 5b freezes "today" to, so any shared fixture dates line up
// across both phases' captures.
const FIXED_NOW = "2026-12-29T12:00:00.000Z";

const SETTLE_MS = 400;
const TOUR_WHOLE_MAX_HEIGHT = 3500;

function heightFor(width) {
  return width === 390 ? 844 : 900;
}

async function waitForFonts(page) {
  await page.evaluate(() => document.fonts.ready);
}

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

function watchConsole(page, tag, consoleErrors) {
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
}

// Every product visual mounts near its own scroll position and plays its
// one-time reveal; this scrolls past all of them once so every later
// capture in the same page finds them already settled. Returns to the top.
async function warmUp(page) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const innerHeight = await page.evaluate(() => window.innerHeight);
  for (let y = 0; y < total; y += Math.round(innerHeight * 0.85)) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(250);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(SETTLE_MS);
}

// A capture taller than the viewport draws the sticky header wherever the
// page happens to be scrolled, over the section being captured. Static, it
// stays at the top of the page and nothing else moves.
async function neutralizeHeader(page) {
  await page.evaluate(() => {
    const header = document.querySelector("header");
    if (header) header.style.setProperty("position", "static", "important");
  });
}

async function findSection(page, headingText) {
  return page.evaluate((headingText) => {
    const heading = [...document.querySelectorAll("h2")].find((h) => h.textContent === headingText);
    const section = heading.closest("section");
    const rect = section.getBoundingClientRect();
    return { top: rect.top + window.scrollY, height: rect.height };
  }, headingText);
}

function chatList(page) {
  return page.getByRole("list", { name: "A real group chat, on a bad week." });
}

// The box that sticks while staged, which is also the section's plain
// content box when it isn't.
function chatStage(page) {
  return chatList(page).locator("xpath=ancestor::*[3]");
}

async function isChatResolved(page) {
  return page.evaluate(() => {
    const list = document.querySelector('[aria-label="The same week in Caretree"]');
    return !!list && getComputedStyle(list).opacity === "1";
  });
}

// Scrolls down from the section's own top until the list has (or hasn't)
// taken over from the chat.
async function scrollChatToState(page, info, resolved) {
  for (let y = info.top; y <= info.top + info.height; y += 24) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(30);
    if ((await isChatResolved(page)) === resolved) {
      await page.waitForTimeout(SETTLE_MS);
      return;
    }
  }
  throw new Error(`chat section never reached resolved=${resolved}`);
}

async function captureStage(page, outPath) {
  const box = await chatStage(page).boundingBox();
  await page.screenshot({ path: outPath, clip: box });
}

async function captureSection(locator, outPath) {
  await locator.scrollIntoViewIfNeeded();
  await locator.screenshot({ path: outPath });
}

async function run(baseUrl, outDir) {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: "chromium" });
  const consoleErrors = [];
  const horizontalScrollViolations = [];

  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      const tag = `${theme}-${width}`;
      const isMobileDevice = width === 390;
      const mobileOpts = isMobileDevice ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {};

      // --- Normal motion: every single-section capture. ---
      const context = await browser.newContext({
        viewport: { width, height: heightFor(width) },
        timezoneId: "UTC",
        ...mobileOpts,
      });
      await context.addInitScript((mode) => {
        window.localStorage.setItem("caretree-theme-mode", mode);
      }, theme);
      const page = await context.newPage();
      watchConsole(page, tag, consoleErrors);
      await page.clock.setFixedTime(FIXED_NOW);

      await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
      await waitForFonts(page);
      await assertNoHorizontalScroll(page, `${tag} load`, horizontalScrollViolations);

      await warmUp(page);
      await assertNoHorizontalScroll(page, `${tag} warmed up`, horizontalScrollViolations);

      // Chat and resolved list, while the stage is still genuinely sticky.
      const chatInfo = await findSection(page, "Sound familiar?");
      await scrollChatToState(page, chatInfo, false);
      await captureStage(page, path.join(outDir, `sound-familiar-chat-${tag}.png`));
      console.log(`done: sound-familiar-chat ${tag}`);

      await scrollChatToState(page, chatInfo, true);
      await captureStage(page, path.join(outDir, `sound-familiar-resolved-${tag}.png`));
      console.log(`done: sound-familiar-resolved ${tag}`);
      await assertNoHorizontalScroll(page, `${tag} chat`, horizontalScrollViolations);

      // From here on nothing needs the header sticky, and tall sections need it not to be.
      await neutralizeHeader(page);

      for (const headline of TOUR_HEADLINES) {
        const feature = page.getByRole("heading", { level: 3, name: headline, exact: true }).locator("xpath=ancestor::*[2]");
        await captureSection(feature, path.join(outDir, `tour-${slug(headline)}-${tag}.png`));
      }
      console.log(`done: tour features ${tag}`);

      const tour = page.getByRole("region", { name: "The four things you'll use every week" });
      const tourHeight = (await tour.boundingBox()).height;
      if (tourHeight <= TOUR_WHOLE_MAX_HEIGHT) {
        await captureSection(tour, path.join(outDir, `tour-whole-${tag}.png`));
        console.log(`done: tour-whole ${tag}`);
      } else {
        console.log(`skip: tour-whole ${tag} (${Math.round(tourHeight)}px, too tall to read as one image)`);
      }

      await captureSection(
        page.getByRole("region", { name: "See it with a family already using it" }),
        path.join(outDir, `demo-break-${tag}.png`),
      );
      console.log(`done: demo-break ${tag}`);

      await captureSection(
        page.getByRole("region", { name: "So no one sibling carries it all." }),
        path.join(outDir, `fairness-${tag}.png`),
      );
      console.log(`done: fairness ${tag}`);

      await captureSection(
        page.getByRole("region", { name: "Hand it to the ER nurse." }),
        path.join(outDir, `emergency-card-${tag}.png`),
      );
      console.log(`done: emergency-card ${tag}`);

      await captureSection(
        page.getByRole("region", { name: "Getting started takes minutes" }),
        path.join(outDir, `how-it-works-${tag}.png`),
      );
      console.log(`done: how-it-works ${tag}`);
      await assertNoHorizontalScroll(page, `${tag} sections`, horizontalScrollViolations);

      // --- Reduced motion: the chat section's static fallback. ---
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.reload({ waitUntil: "networkidle" });
      await waitForFonts(page);
      await assertNoHorizontalScroll(page, `${tag} reduced-motion load`, horizontalScrollViolations);
      await neutralizeHeader(page);
      await captureSection(chatStage(page), path.join(outDir, `sound-familiar-reduced-motion-${tag}.png`));
      console.log(`done: sound-familiar-reduced-motion ${tag}`);

      await context.close();

      // --- Full page, both widths, as a fresh context. ---
      // Under reduced motion, so the chat section shows the chat and the
      // list together. Its sticky track would leave a screen of blank
      // space in a capture that never scrolls. At 1x on a phone, because
      // Chromium repeats a page this tall at 2x.
      const fullPageContext = await browser.newContext({
        viewport: { width, height: heightFor(width) },
        timezoneId: "UTC",
        ...(isMobileDevice ? { isMobile: true, hasTouch: true } : {}),
      });
      await fullPageContext.addInitScript((mode) => {
        window.localStorage.setItem("caretree-theme-mode", mode);
      }, theme);
      const fullPage = await fullPageContext.newPage();
      watchConsole(fullPage, `${tag} full-page`, consoleErrors);
      await fullPage.clock.setFixedTime(FIXED_NOW);
      await fullPage.emulateMedia({ reducedMotion: "reduce" });
      await fullPage.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
      await waitForFonts(fullPage);
      await assertNoHorizontalScroll(fullPage, `${tag} full-page load`, horizontalScrollViolations);
      await warmUp(fullPage);
      await fullPage.evaluate(() => window.scrollTo(0, 0));
      await fullPage.waitForTimeout(SETTLE_MS);
      await assertNoHorizontalScroll(fullPage, `${tag} full-page`, horizontalScrollViolations);
      await fullPage.screenshot({ path: path.join(outDir, `full-page-${tag}.png`), fullPage: true });
      console.log(`done: full-page ${tag}`);
      await fullPageContext.close();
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

const TOUR_HEADLINES = [
  "Assigned, not asked about.",
  "Split it, track it, settle it.",
  "Find it before you need it.",
  "Catch up without six phone calls.",
];

function slug(headline) {
  return { "Assigned, not asked about.": "tasks", "Split it, track it, settle it.": "expenses", "Find it before you need it.": "documents", "Catch up without six phone calls.": "activity" }[headline];
}

// --- Record mode: frames for the chat-resolving GIF. ---

// From just before the messages arrive to well past the turn, in pixels
// from the section's top.
const RECORD_START_OFFSET = -260;
const RECORD_END_OFFSET = 500;

async function record(baseUrl, framesDir, theme) {
  await mkdir(framesDir, { recursive: true });
  const browser = await chromium.launch({ channel: "chromium" });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "UTC" });
  await context.addInitScript((mode) => {
    window.localStorage.setItem("caretree-theme-mode", mode);
  }, theme);
  const page = await context.newPage();
  const consoleErrors = [];
  watchConsole(page, `record-${theme}`, consoleErrors);
  await page.clock.setFixedTime(FIXED_NOW);
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await waitForFonts(page);
  // The page's own smooth-scroll default would ease every `scrollTo`,
  // fighting the steady steps below.
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });

  const info = await findSection(page, "Sound familiar?");
  const start = info.top + RECORD_START_OFFSET;
  const engaged = info.top + 20;
  const resolvedTarget = info.top + RECORD_END_OFFSET;

  const frames = [];
  const t0 = Date.now();
  async function shoot() {
    const file = path.join(framesDir, `frame-${String(frames.length).padStart(4, "0")}.png`);
    await page.screenshot({ path: file });
    frames.push({ file, t: Date.now() - t0 });
  }
  async function hold(ms) {
    const until = Date.now() + ms;
    while (Date.now() < until) await shoot();
  }

  await page.evaluate((y) => window.scrollTo(0, y), start);
  await page.waitForTimeout(100);

  // Messages arriving: a steady scroll across the engage point, which is
  // also where the stage's own arrival threshold sits.
  for (let i = 0; i <= 16; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), start + ((engaged - start) * i) / 16);
    await shoot();
  }

  // Long enough for the last messages to arrive and be read.
  await hold(2600);

  // The change: scroll on through the turn threshold.
  for (let i = 0; i <= 10; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), engaged + ((resolvedTarget - engaged) * i) / 10);
    await shoot();
  }
  for (let i = 0; i < 20 && !(await isChatResolved(page)); i++) {
    await page.evaluate(() => window.scrollBy(0, 20));
    await shoot();
  }

  await hold(2800);

  await writeFile(path.join(framesDir, "timestamps.json"), JSON.stringify(frames.map((f) => f.t)));
  console.log(`recorded ${frames.length} frames over ${Date.now() - t0}ms`);

  await browser.close();
  if (consoleErrors.length > 0) {
    console.error("FAILED:", consoleErrors);
    process.exit(1);
  }
}

const argv = process.argv.slice(2);
if (argv[0] === "--record") {
  const [, baseUrl, framesDir, theme] = argv;
  if (!baseUrl || !framesDir || !theme) {
    console.error("Usage: node scripts/screenshot-phase5c.mjs --record <baseUrl> <framesDir> <light|dark>");
    process.exit(1);
  }
  record(baseUrl, framesDir, theme).catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  const [baseUrl, outDir] = argv;
  if (!baseUrl || !outDir) {
    console.error("Usage: node scripts/screenshot-phase5c.mjs <baseUrl> <outDir>");
    process.exit(1);
  }
  run(baseUrl, outDir).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

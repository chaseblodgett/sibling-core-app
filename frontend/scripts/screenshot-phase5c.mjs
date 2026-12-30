#!/usr/bin/env node
// Phase 5c (the marketing sections after the hero) verification
// screenshots: the full page at 1440 and 390, each new section alone at
// both widths (the chat in its arrived and resolved states, each tour
// feature and the tour as a whole where that's still readable,
// demo-break, fairness, emergency-card, how-it-works), and the chat
// section's reduced-motion fallback — each in both themes. Requires the
// dev server already running at <baseUrl>.
//
// A second mode records PNG frames of the chat resolving, for a GIF built
// separately with Pillow.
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

// The header is the page's one other `position: sticky` element (besides
// the chat stage, which needs to stay sticky for its own captures).
// Chromium's beyond-viewport rendering — used for any element taller than
// the viewport, and by `locator.screenshot()` in general — pins a sticky
// element at whatever the real scroll position happens to be rather than
// scrolling it with the rest of the page, so it floats mid-frame over
// whatever section is being captured. Dropping it to `static` removes it
// from every later capture in this page without moving anything else:
// its static position is already the top of the page.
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

// Three levels above the chat `<ol>` is the box that's sticky while
// staged: containerRef's grid, then the heading+grid Container, then this
// one. The same nesting holds under the static (reduced-motion/too-short)
// layout, which changes styles, not structure — so this also finds the
// section's plain content box there.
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
// taken over from the chat, polling the DOM rather than trusting the
// stage's internal scroll-distance constants, which can shift as the
// section is tuned.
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

// The stage fits one viewport at every width this runs at, so a plain
// clip of its current (correctly "stuck") position is enough — no need
// for the beyond-viewport path the other captures use below.
async function captureStage(page, outPath) {
  const box = await chatStage(page).boundingBox();
  await page.screenshot({ path: outPath, clip: box });
}

// For everything else: scroll the section into view and clip to its own
// box. `locator.screenshot()` handles sections taller than one viewport on
// its own (Chromium renders the clip beyond the current viewport), which
// is also why the header has to be neutralized first.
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
      // The chat stage's sticky track reserves scroll distance with
      // nothing to show for most of it; a fullPage capture renders the
      // whole document at once, with no real scrolling, so the stage
      // paints at its track's static (unstuck) position and leaves the
      // rest of that reserved height blank. Capturing under
      // prefers-reduced-motion sidesteps this: the section drops its
      // track entirely and lays out chat and list in normal flow, so the
      // full page has no sticky content anywhere to get this wrong. At
      // 390, deviceScaleFactor also has to drop to 1 for this one shot —
      // Chromium's full-page capture repeats the whole page once per
      // extra pixel ratio at 2x, confirmed by comparing output heights.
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

// How far above the stage's engage point to start (chat visible, empty,
// not yet arrived) and how far past the turn threshold to end up
// (comfortably resolved) — both measured once against the live page and
// kept as constants rather than re-derived every run.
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

  await page.evaluate((y) => window.scrollTo(0, y), start);
  await page.waitForTimeout(100);

  // Messages arriving: a steady scroll across the engage point, which is
  // also where the stage's own arrival threshold sits.
  for (let i = 0; i <= 16; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), start + ((engaged - start) * i) / 16);
    await shoot();
  }

  // A beat on the finished chat.
  for (let i = 0; i < 8; i++) await shoot();

  // The change: scroll on through the turn threshold.
  for (let i = 0; i <= 10; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), engaged + ((resolvedTarget - engaged) * i) / 10);
    await shoot();
  }
  // In case the threshold needs a little more room than measured.
  for (let i = 0; i < 20 && !(await isChatResolved(page)); i++) {
    await page.evaluate(() => window.scrollBy(0, 20));
    await shoot();
  }

  // A beat on the finished list.
  for (let i = 0; i < 8; i++) await shoot();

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

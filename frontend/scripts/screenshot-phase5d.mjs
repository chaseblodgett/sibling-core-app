#!/usr/bin/env node
// Phase 5d (the closing sections plus the new public pages) verification
// screenshots: the full marketing page, the full /privacy, /terms and
// /about pages, the Privacy & trust section, the FAQ with its first item
// open, and the final CTA with the footer, signed out and signed in —
// each in both themes and at 1440 and 390. Requires the dev servers
// already running at <baseUrl> (frontend) and http://localhost:8080 (API).
//
// Usage:
//   node scripts/screenshot-phase5d.mjs <baseUrl> <outDir>

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const WIDTHS = [1440, 390];
const THEMES = ["dark", "light"];

// Same instant 5b/5c freeze "today" to, so any shared fixture dates line
// up across phases' captures.
const FIXED_NOW = "2026-12-29T12:00:00.000Z";

const SETTLE_MS = 400;
const API_BASE_URL = "http://localhost:8080/api/v1";
const FINAL_CTA_NAME = "Your siblings are one code away.";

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

function finalCtaRegion(page) {
  return page.getByRole("region", { name: FINAL_CTA_NAME });
}

async function captureSection(locator, outPath) {
  await locator.scrollIntoViewIfNeeded();
  await locator.screenshot({ path: outPath });
}

// Reduced motion only matters for "/": its chat section swaps to a
// resolved list at a scroll threshold, and Playwright's own full-page
// stitching would otherwise catch it mid-swap. The prose pages have
// nothing scroll-linked, so this is a no-op for them.
async function captureFullPage(page, url, label, tag, outDir, violations) {
  await page.goto(url, { waitUntil: "networkidle" });
  await waitForFonts(page);
  await assertNoHorizontalScroll(page, `${label} ${tag} load`, violations);
  await warmUp(page); // already ends scrolled to top and settled
  await assertNoHorizontalScroll(page, `${label} ${tag} settled`, violations);
  await page.screenshot({ path: path.join(outDir, `${label}-${tag}.png`), fullPage: true });
  console.log(`done: ${label} ${tag}`);
}

// The final CTA and the footer run on into each other with no border, so
// they're captured as one image: a clip spanning both. Collapsing every
// earlier <main> sibling first keeps the full-page shot this clip comes
// from short, instead of a ~28,000 device-px-tall page at 2x — the size
// Chromium's repeat-at-2x bug actually bites at. Collapsed rather than
// `display: none`: the chat section's travel animation resize-observes its
// own elements and reads their offsetParent chain, which breaks once an
// ancestor leaves layout entirely.
async function captureCtaAndFooter(page, outPath) {
  await neutralizeHeader(page);
  await page.evaluate((name) => {
    const main = document.querySelector("main");
    const cta = [...main.children].find((el) => el.querySelector("h2")?.textContent === name);
    for (const child of main.children) {
      if (child === cta) break;
      child.style.setProperty("visibility", "hidden", "important");
      child.style.setProperty("max-height", "0px", "important");
      child.style.setProperty("overflow", "hidden", "important");
      child.style.setProperty("margin", "0px", "important");
      child.style.setProperty("padding", "0px", "important");
      child.style.setProperty("border", "0px", "important");
    }
  }, FINAL_CTA_NAME);
  await page.evaluate(() => window.scrollTo(0, 0));
  const viewport = page.viewportSize();
  const docRect = (el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height };
  };
  const ctaRect = await finalCtaRegion(page).evaluate(docRect);
  const footerRect = await page.locator("footer").evaluate(docRect);
  await page.screenshot({
    path: outPath,
    fullPage: true,
    clip: { x: 0, y: ctaRect.top, width: viewport.width, height: footerRect.top + footerRect.height - ctaRect.top },
  });
}

// A throwaway account, created straight against the API rather than
// through the signup page, so no page ever mounts the Google button (and
// its localhost 403/GSI_LOGGER noise) on the way to being signed in.
async function signUp() {
  const email = `phase5d-${Date.now()}@example.com`;
  const res = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "Phase5dScreens!1", first_name: "Phase", last_name: "Five" }),
  });
  if (!res.ok) throw new Error(`signup failed: ${res.status} ${await res.text()}`);
  return (await res.json()).token;
}

// `signedIn` goes true the moment the token is in storage, but the CTA
// stays hidden (visibility, not unmounted) until auth confirms it against
// the API. Waits inside the final CTA itself, since the header has its own
// "Go to Dashboard" link too.
async function waitForSignedInCta(page) {
  await finalCtaRegion(page).getByRole("link", { name: "Go to Dashboard" }).waitFor({ state: "visible" });
}

// One browser context + page: themed, clock-frozen, and optionally signed
// in, for each of the three passes below.
async function openContext(browser, { width, height, mobileOpts, theme, token, watchTag, consoleErrors }) {
  const context = await browser.newContext({ viewport: { width, height }, timezoneId: "UTC", ...mobileOpts });
  await context.addInitScript((mode) => {
    window.localStorage.setItem("caretree-theme-mode", mode);
  }, theme);
  if (token) {
    await context.addInitScript((t) => {
      window.localStorage.setItem("sibling_core_token", t);
    }, token);
  }
  const page = await context.newPage();
  watchConsole(page, watchTag, consoleErrors);
  await page.clock.setFixedTime(FIXED_NOW);
  return { context, page };
}

async function run(baseUrl, outDir) {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: "chromium" });
  const consoleErrors = [];
  const horizontalScrollViolations = [];

  try {
    const token = await signUp(); // one account, reused for every signed-in capture this run

    for (const theme of THEMES) {
      for (const width of WIDTHS) {
        const tag = `${theme}-${width}`;
        const isMobileDevice = width === 390;
        // Section/clip captures render crisper at 2x; full-page ones can't,
        // since Chromium repeats a page this tall at 2x (the reason 5c gives).
        const sectionMobileOpts = isMobileDevice ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {};
        const fullPageMobileOpts = isMobileDevice ? { isMobile: true, hasTouch: true } : {};
        const height = heightFor(width);

        // --- Full pages: "/", then /privacy, /terms, /about. ---
        const { context: fpContext, page: fpPage } = await openContext(browser, {
          width,
          height,
          mobileOpts: fullPageMobileOpts,
          theme,
          watchTag: `${tag} full-page`,
          consoleErrors,
        });

        await fpPage.emulateMedia({ reducedMotion: "reduce" });
        await captureFullPage(fpPage, `${baseUrl}/`, "full-page", tag, outDir, horizontalScrollViolations);

        await fpPage.emulateMedia({ reducedMotion: "no-preference" });
        await captureFullPage(fpPage, `${baseUrl}/privacy`, "full-privacy", tag, outDir, horizontalScrollViolations);
        await captureFullPage(fpPage, `${baseUrl}/terms`, "full-terms", tag, outDir, horizontalScrollViolations);
        await captureFullPage(fpPage, `${baseUrl}/about`, "full-about", tag, outDir, horizontalScrollViolations);

        await fpContext.close();

        // --- Sections on "/", signed out: Privacy & trust, FAQ, final CTA + footer. ---
        const { context: sectionContext, page: sectionPage } = await openContext(browser, {
          width,
          height,
          mobileOpts: sectionMobileOpts,
          theme,
          watchTag: tag,
          consoleErrors,
        });

        await sectionPage.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
        await waitForFonts(sectionPage);
        await assertNoHorizontalScroll(sectionPage, `${tag} load`, horizontalScrollViolations);
        await warmUp(sectionPage);
        await neutralizeHeader(sectionPage);

        await captureSection(
          sectionPage.getByRole("region", { name: "Your family's information, handled like it matters" }),
          path.join(outDir, `privacy-trust-${tag}.png`),
        );
        console.log(`done: privacy-trust ${tag}`);

        const faqSection = sectionPage.getByRole("region", { name: "Frequently asked questions" });
        await faqSection.getByRole("button").first().click();
        await sectionPage.mouse.move(0, 0); // so no question is captured in its hover colour
        await sectionPage.waitForTimeout(SETTLE_MS); // let the open transition finish
        await captureSection(faqSection, path.join(outDir, `faq-open-${tag}.png`));
        console.log(`done: faq-open ${tag}`);

        await captureCtaAndFooter(sectionPage, path.join(outDir, `final-cta-signed-out-${tag}.png`));
        console.log(`done: final-cta-signed-out ${tag}`);
        await assertNoHorizontalScroll(sectionPage, `${tag} sections`, horizontalScrollViolations);

        await sectionContext.close();

        // --- Same final CTA + footer, signed in. ---
        const { context: signedInContext, page: signedInPage } = await openContext(browser, {
          width,
          height,
          mobileOpts: sectionMobileOpts,
          theme,
          token,
          watchTag: `${tag} signed-in`,
          consoleErrors,
        });

        await signedInPage.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
        await waitForFonts(signedInPage);
        await waitForSignedInCta(signedInPage);
        await assertNoHorizontalScroll(signedInPage, `${tag} signed-in load`, horizontalScrollViolations);
        await warmUp(signedInPage);

        await captureCtaAndFooter(signedInPage, path.join(outDir, `final-cta-signed-in-${tag}.png`));
        console.log(`done: final-cta-signed-in ${tag}`);
        await assertNoHorizontalScroll(signedInPage, `${tag} signed-in sections`, horizontalScrollViolations);

        await signedInContext.close();
      }
    }
  } finally {
    await browser.close();
  }

  if (consoleErrors.length > 0 || horizontalScrollViolations.length > 0) {
    console.error("\nFAILED:");
    for (const err of consoleErrors) console.error(`  console error: ${err}`);
    for (const violation of horizontalScrollViolations) console.error(`  horizontal scroll: ${violation}`);
    process.exit(1);
  }
}

const [baseUrl, outDir] = process.argv.slice(2);
if (!baseUrl || !outDir) {
  console.error("Usage: node scripts/screenshot-phase5d.mjs <baseUrl> <outDir>");
  process.exit(1);
}
run(baseUrl, outDir).catch((err) => {
  console.error(err);
  process.exit(1);
});

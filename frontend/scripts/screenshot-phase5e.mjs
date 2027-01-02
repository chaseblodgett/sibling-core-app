#!/usr/bin/env node
// Phase 5e (SEO and performance) verification. Against a production preview
// built with VITE_SITE_URL=https://caretree.example (override with SITE_URL
// if you build with another origin), it:
//   1. captures the six public routes full-page, in both themes, at 1440 and
//      390 (a real 390x844 viewport);
//   2. asserts, per route, no horizontal scroll, the title / description /
//      canonical, the self-hosted fonts, the third-party requests (none on
//      the prose pages, the Google script exactly once on /login and
//      /signup), the JSON-LD blocks on "/", and that "/" loads no app chunk;
//   3. checks the served build: index.html's head tags, robots.txt,
//      sitemap.xml and og-image.png;
//   4. walks the signed-in app from the one-click demo (sidebar at 1440, tab
//      bar and More sheet at 390, then a direct load of every route),
//      sampling every animation frame for a spinner or the route fallback.
// Exits non-zero on any failed assertion or unexpected console error.
// Requires the preview at <baseUrl> and the API at http://localhost:8080.
//
// Usage:
//   node scripts/screenshot-phase5e.mjs <baseUrl> <outDir>

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const WIDTHS = [1440, 390];
const THEMES = ["dark", "light"];

// Same instant 5b-5d freeze "today" to, for the public pages' captures.
const FIXED_NOW = "2026-12-29T12:00:00.000Z";

const SITE_URL = (process.env.SITE_URL ?? "https://caretree.example").replace(/\/+$/, "");
const SETTLE_MS = 400;
const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";
const API_ORIGIN = "http://localhost:8080";
// Where /login and /signup may also go: Google's sign-in script and the
// button it draws. Its font hosts stay forbidden everywhere.
const GOOGLE_HOSTS = /^(accounts\.google\.com|(ssl|www)\.gstatic\.com|www\.google\.com)$/;
const GOOGLE_FALLBACK_TEXT = "Google sign-in isn't available right now.";

// Copy: docs/MARKETING_COPY.md §11, as each page's useDocumentMeta passes it.
const HOME_DESCRIPTION =
  "For siblings sharing care for a parent, Caretree puts tasks, expenses, and documents in one shared place everyone can see, so it's never a mystery who's actually carrying what.";

// `file` is the 5d-style name stem ("/" is "full-page"); `google` marks the
// two pages that mount Google's button and so request its script.
const ROUTES = [
  { path: "/", file: "full-page", title: "Caretree", description: HOME_DESCRIPTION },
  {
    path: "/about",
    file: "full-about",
    title: "About · Caretree",
    description:
      "Why Caretree exists, who it's for, and how it's built: a React app talking to a Go API, with Postgres and private file storage on Supabase.",
  },
  {
    path: "/privacy",
    file: "full-privacy",
    title: "Privacy · Caretree",
    description:
      "What Caretree keeps, where it lives, and who can see it. No ads, no analytics, no tracking scripts, and nothing about your family is ever sold.",
  },
  {
    path: "/terms",
    file: "full-terms",
    title: "Terms · Caretree",
    description:
      "Caretree's terms in plain language: a free project run by one person, not a medical record or an emergency service. What your family adds stays yours.",
  },
  {
    path: "/login",
    file: "full-login",
    title: "Log in · Caretree",
    google: true,
    description:
      "Log in to Caretree to see your family's tasks, expenses, and documents in one shared place, or try the live demo without signing up.",
  },
  {
    path: "/signup",
    file: "full-signup",
    title: "Sign up · Caretree",
    google: true,
    description:
      "Create a free Caretree account and give your siblings one shared place for a parent's tasks, expenses, and documents.",
  },
];

// Chunks that only a signed-in route should ever fetch.
const APP_CHUNK_NAMES = [
  "DashboardPage", "FamilyPage", "ParentsPage", "EmergencyCardPage",
  "TasksPage", "CalendarPage", "ExpensesPage", "DocumentsPage",
  "SettingsPage", "NotFoundPage", "Layout", "ProtectedRoute",
];

// The signed-in routes. `tab` marks the four destinations that have a tab
// on mobile; the rest live in the More sheet.
const APP_ROUTES = [
  { label: "Dashboard", path: "/app", file: "app-dashboard", tab: true },
  { label: "Calendar", path: "/calendar", file: "app-calendar", tab: true },
  { label: "Parents", path: "/parents", file: "app-parents" },
  { label: "Tasks", path: "/tasks", file: "app-tasks", tab: true },
  { label: "Expenses", path: "/expenses", file: "app-expenses", tab: true },
  { label: "Documents", path: "/documents", file: "app-documents" },
  { label: "Family", path: "/family", file: "app-family" },
  { label: "Settings", path: "/settings", file: "app-settings" },
];

const failures = [];
function check(ok, message) {
  if (!ok) {
    failures.push(message);
    console.error(`FAIL: ${message}`);
  }
}

function heightFor(width) {
  return width === 390 ? 844 : 900;
}

// Google's button script answers 403 from localhost (the client ID isn't
// authorised for it) and its own logger prints a matching error. That is
// the only console error this ignores, and only on /login and /signup,
// the pages that mount Google's button.
function isKnownGoogleError(msg) {
  const location = msg.location().url ?? "";
  const text = msg.text();
  const fromGoogle = location.includes("accounts.google.com") || text.includes("GSI_LOGGER");
  return fromGoogle && (text.includes("403") || text.includes("GSI_LOGGER") || text.includes("origin is not allowed"));
}

function watchConsole(page, tag, consoleErrors, { allowGoogle = false } = {}) {
  page.on("console", (msg) => {
    if (msg.type() !== "error" || (allowGoogle && isKnownGoogleError(msg))) return;
    const text = `${tag}: ${msg.text()} (${msg.location().url ?? ""})`;
    consoleErrors.push(text);
    console.error("CONSOLE ERROR", text);
  });
  page.on("pageerror", (err) => {
    const text = `${tag}: ${err.message}`;
    consoleErrors.push(text);
    console.error("PAGE ERROR", text);
  });
}

async function waitForFonts(page) {
  await page.evaluate(() => document.fonts.ready);
}

async function assertNoHorizontalScroll(page, label) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  check(scrollWidth <= clientWidth + 1, `${label}: horizontal scroll, scrollWidth ${scrollWidth} > clientWidth ${clientWidth}`);
}

// Scrolls past everything once so every lazy visual mounts and plays its
// one-time reveal, waits for the chunks that fetched, and returns to the top.
async function warmUp(page) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const innerHeight = await page.evaluate(() => window.innerHeight);
  for (let y = 0; y < total; y += Math.round(innerHeight * 0.85)) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(250);
  }
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(SETTLE_MS);
}

async function newContext(browser, { width, theme }) {
  const mobile = width === 390 ? { isMobile: true, hasTouch: true } : {};
  const context = await browser.newContext({
    viewport: { width, height: heightFor(width) },
    timezoneId: "UTC",
    ...mobile,
  });
  await context.addInitScript((mode) => {
    window.localStorage.setItem("caretree-theme-mode", mode);
  }, theme);
  return context;
}

// ---------------------------------------------------------------- public

const isChunk = (url, name) => {
  const file = new URL(url).pathname.split("/").pop() ?? "";
  return file.endsWith(".js") && file.startsWith(`${name}-`);
};

async function checkPublicRoute(page, route, tag, requests) {
  const label = `${route.path} ${tag}`;

  const meta = await page.evaluate(() => ({
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? null,
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
  }));
  check(meta.title === route.title, `${label}: title "${meta.title}", expected "${route.title}"`);
  check(meta.description === route.description, `${label}: description "${meta.description}"`);
  const canonical = `${SITE_URL}${route.path}`;
  check(meta.canonical === canonical, `${label}: canonical "${meta.canonical}", expected "${canonical}"`);

  const fonts = await page.evaluate(() =>
    [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replaceAll('"', "")),
  );
  check(fonts.includes("Inter"), `${label}: Inter not loaded (loaded: ${fonts.join(", ") || "none"})`);
  check(fonts.includes("Fraunces"), `${label}: Fraunces not loaded (loaded: ${fonts.join(", ") || "none"})`);

  const fontRequests = requests.filter((url) => /\.(woff2?|ttf|otf)(\?|$)/.test(new URL(url).pathname + new URL(url).search));
  check(fontRequests.length > 0, `${label}: no font files requested`);
  for (const url of fontRequests) {
    check(new URL(url).pathname.startsWith("/fonts/"), `${label}: font file from outside /fonts/: ${url}`);
  }

  // Everything must be this site or the API (data: and blob: aren't requests
  // to anywhere); the two sign-in pages may also reach Google.
  const allowedOrigins = new Set([new URL(page.url()).origin, API_ORIGIN]);
  const thirdParty = requests.filter((url) => {
    const u = new URL(url);
    if (u.protocol === "data:" || u.protocol === "blob:") return false;
    if (allowedOrigins.has(u.origin)) return false;
    return !(route.google && GOOGLE_HOSTS.test(u.hostname));
  });
  check(thirdParty.length === 0, `${label}: third-party requests: ${[...new Set(thirdParty)].join(", ")}`);
  if (route.google) {
    const scripts = requests.filter((url) => url === GOOGLE_SCRIPT);
    check(scripts.length === 1, `${label}: Google script requested ${scripts.length} times, expected once`);
    check(
      !requests.some((url) => /fonts\.(googleapis|gstatic)\.com/.test(url)),
      `${label}: Google Fonts requested`,
    );
    // The button is an iframe from Google; without it the alert takes its place.
    const settled = await page
      .waitForFunction(
        (text) =>
          document.querySelector('iframe[src*="accounts.google.com"]') ||
          [...document.querySelectorAll('[role="alert"]')].some((el) => el.textContent?.includes(text)),
        GOOGLE_FALLBACK_TEXT,
        { timeout: 9000 },
      )
      .then(() => true)
      .catch(() => false);
    check(settled, `${label}: neither Google's button nor the fallback alert appeared`);
  }

  if (route.path === "/") {
    const blocks = await page.evaluate(() =>
      [...document.querySelectorAll('script[type="application/ld+json"]')].map((el) => {
        try {
          return JSON.parse(el.textContent ?? "")["@type"];
        } catch {
          return "INVALID";
        }
      }),
    );
    check(blocks.filter((t) => t === "FAQPage").length === 1, `${label}: FAQPage blocks: ${blocks.join(", ")}`);
    check(
      blocks.filter((t) => t === "SoftwareApplication").length === 1,
      `${label}: SoftwareApplication blocks: ${blocks.join(", ")}`,
    );
    check(blocks.length === 2, `${label}: ${blocks.length} JSON-LD blocks, expected 2`);

    const appChunks = requests.filter((url) => {
      return APP_CHUNK_NAMES.some((name) => isChunk(url, name));
    });
    check(appChunks.length === 0, `${label}: app chunks loaded on "/": ${appChunks.join(", ")}`);
  }
}

async function capturePublicRoute(browser, baseUrl, route, theme, width, outDir, consoleErrors) {
  const tag = `${theme}-${width}`;
  const context = await newContext(browser, { width, theme });
  const page = await context.newPage();
  watchConsole(page, `${route.path} ${tag}`, consoleErrors, { allowGoogle: route.google });
  const requests = [];
  page.on("request", (req) => requests.push(req.url()));
  await page.clock.setFixedTime(FIXED_NOW);
  // "/" swaps its chat section at a scroll threshold; reduced motion keeps
  // Playwright's full-page stitching from catching it mid-swap (as in 5d).
  await page.emulateMedia({ reducedMotion: route.path === "/" ? "reduce" : "no-preference" });

  await page.goto(`${baseUrl}${route.path}`, { waitUntil: "networkidle" });
  await waitForFonts(page);
  if (route.path === "/") {
    // The sections below the hero load in after the first paint.
    await page.getByRole("region", { name: "Frequently asked questions" }).waitFor({ state: "attached", timeout: 15000 });
  }
  await assertNoHorizontalScroll(page, `${route.path} ${tag} load`);
  await warmUp(page);
  await waitForFonts(page);
  await assertNoHorizontalScroll(page, `${route.path} ${tag} settled`);
  await checkPublicRoute(page, route, tag, requests);
  await page.screenshot({ path: path.join(outDir, `${route.file}-${tag}.png`), fullPage: true });
  console.log(`done: ${route.file} ${tag}`);
  await context.close();
}

// The first screen of "/" as a visitor gets it: motion on, everything
// settled, viewport-sized rather than full-page.
async function captureHero(browser, baseUrl, theme, width, outDir, consoleErrors) {
  const tag = `${theme}-${width}`;
  const context = await newContext(browser, { width, theme });
  const page = await context.newPage();
  watchConsole(page, `hero ${tag}`, consoleErrors);
  await page.clock.setFixedTime(FIXED_NOW);
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await waitForFonts(page);
  await page.getByRole("region", { name: "Frequently asked questions" }).waitFor({ state: "attached", timeout: 15000 });
  await warmUp(page);
  await page.screenshot({ path: path.join(outDir, `hero-${tag}.png`) });
  console.log(`done: hero ${tag}`);
  await context.close();
}

// ----------------------------------------------------------- served build

function attr(tag, name) {
  return tag?.match(new RegExp(`\\s${name}="([^"]*)"`, "s"))?.[1] ?? null;
}

async function checkServedBuild(baseUrl) {
  const html = await (await fetch(`${baseUrl}/`)).text();
  // Comments mention the placeholder by name; only real tags count.
  const head = html.slice(0, html.indexOf("</head>")).replace(/<!--[\s\S]*?-->/g, "");

  check(!head.includes("%VITE_SITE_URL%"), "index.html: leftover %VITE_SITE_URL%");
  check(!/%[A-Z_]+%/.test(head), "index.html: leftover %PLACEHOLDER% in the head");

  const metas = head.match(/<meta\b[^>]*>/gs) ?? [];
  const links = head.match(/<link\b[^>]*>/gs) ?? [];
  const byName = (name) => metas.filter((t) => attr(t, "name") === name);
  const byProp = (prop) => metas.filter((t) => attr(t, "property") === prop);
  const content = (tags) => attr(tags[0], "content");
  const absolute = (value) => typeof value === "string" && value.startsWith(`${SITE_URL}/`);

  const description = byName("description");
  check(description.length === 1 && (content(description) ?? "") !== "", "index.html: description missing or duplicated");

  const canonical = links.filter((t) => attr(t, "rel") === "canonical");
  check(canonical.length === 1 && attr(canonical[0], "href") === `${SITE_URL}/`, "index.html: canonical missing or not absolute");

  const themeColors = byName("theme-color");
  check(themeColors.length === 2, `index.html: ${themeColors.length} theme-color tags, expected 2`);
  const schemes = themeColors.map((t) => attr(t, "media")).sort();
  check(
    schemes.join("|") === "(prefers-color-scheme: dark)|(prefers-color-scheme: light)",
    `index.html: theme-color media queries: ${schemes.join(" | ")}`,
  );
  check(themeColors.every((t) => /^#[0-9a-f]{6}$/i.test(attr(t, "content") ?? "")), "index.html: theme-color content is not a hex colour");

  const ogProps = [
    "og:type", "og:site_name", "og:locale", "og:title", "og:description", "og:url",
    "og:image", "og:image:width", "og:image:height", "og:image:type", "og:image:alt",
  ];
  for (const prop of ogProps) {
    const found = byProp(prop);
    check(found.length === 1 && (content(found) ?? "") !== "", `index.html: ${prop} missing or duplicated`);
  }
  const twitterNames = ["twitter:card", "twitter:title", "twitter:description", "twitter:image", "twitter:image:alt"];
  for (const name of twitterNames) {
    const found = byName(name);
    check(found.length === 1 && (content(found) ?? "") !== "", `index.html: ${name} missing or duplicated`);
  }
  check(content(byProp("og:url")) === `${SITE_URL}/`, "index.html: og:url is not the absolute site URL");
  check(absolute(content(byProp("og:image"))), "index.html: og:image is not an absolute URL");
  check(absolute(content(byName("twitter:image"))), "index.html: twitter:image is not an absolute URL");
  check(content(byName("twitter:card")) === "summary_large_image", "index.html: twitter:card is not summary_large_image");
  check(content(byProp("og:image:width")) === "1200", "index.html: og:image:width is not 1200");
  check(content(byProp("og:image:height")) === "630", "index.html: og:image:height is not 630");

  const robots = await fetch(`${baseUrl}/robots.txt`);
  const robotsText = await robots.text();
  check(robots.ok && /text\/plain/.test(robots.headers.get("content-type") ?? ""), `/robots.txt: status ${robots.status}, type ${robots.headers.get("content-type")}`);
  check(robotsText.includes(`Sitemap: ${SITE_URL}/sitemap.xml`), "/robots.txt: Sitemap line missing or not absolute");
  check(!robotsText.includes("%"), "/robots.txt: leftover placeholder");
  // Rules match by prefix, so a bare /app would block /apple-touch-icon.png.
  check(/^Disallow: \/app\$$/m.test(robotsText), "/robots.txt: /app rule missing its $");

  const sitemap = await fetch(`${baseUrl}/sitemap.xml`);
  const sitemapText = await sitemap.text();
  check(sitemap.ok && /xml/.test(sitemap.headers.get("content-type") ?? ""), `/sitemap.xml: status ${sitemap.status}, type ${sitemap.headers.get("content-type")}`);
  const locs = [...sitemapText.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
  check(locs.length === ROUTES.length, `/sitemap.xml: ${locs.length} urls, expected ${ROUTES.length}`);
  for (const route of ROUTES) {
    check(locs.includes(`${SITE_URL}${route.path}`), `/sitemap.xml: ${route.path} missing`);
  }

  // A PNG's IHDR chunk holds its width and height at bytes 16 and 20.
  const ogRes = await fetch(`${baseUrl}/og-image.png`);
  const png = Buffer.from(await ogRes.arrayBuffer());
  const isPng = png.length > 24 && png.subarray(1, 4).toString() === "PNG";
  check(ogRes.ok && isPng, `/og-image.png: status ${ogRes.status}, PNG ${isPng}`);
  const size = isPng ? { width: png.readUInt32BE(16), height: png.readUInt32BE(20) } : null;
  check(size?.width === 1200 && size?.height === 630, `/og-image.png: size ${size?.width}x${size?.height}, expected 1200x630`);
  console.log(`served build: ${metas.length} meta tags, og-image ${size?.width}x${size?.height}, ${locs.length} sitemap urls`);
}

// ---------------------------------------------------------------- app walk

// Installed before any page script: samples every animation frame for a
// spinner or the route fallback (an empty aria-busy box) and counts the
// frames with each. Reset before a navigation, read after it.
function installFrameSampler() {
  const state = { frames: 0, spinner: 0, fallback: 0 };
  window.__sampler = state;
  const tick = () => {
    state.frames += 1;
    if (document.querySelector(".MuiCircularProgress-root")) state.spinner += 1;
    if (document.querySelector('[aria-busy="true"]')) state.fallback += 1;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const resetSampler = (page) => page.evaluate(() => Object.assign(window.__sampler, { frames: 0, spinner: 0, fallback: 0 }));
const readSampler = (page) => page.evaluate(() => ({ ...window.__sampler }));

// The route has rendered once its <main> has content and neither a spinner
// nor the fallback is left.
async function waitForRouteRendered(page) {
  await page.waitForFunction(
    () => {
      const main = document.querySelector("main");
      return (
        main?.textContent?.trim() &&
        !document.querySelector(".MuiCircularProgress-root") &&
        !document.querySelector('[aria-busy="true"]')
      );
    },
    undefined,
    { timeout: 15000 },
  );
}

const navLog = [];
async function recordStep(page, width, via, routePath) {
  await waitForRouteRendered(page);
  await page.waitForTimeout(150); // a few more sampled frames after it settles
  const s = await readSampler(page);
  navLog.push({ width, via, route: routePath, ...s });
  const flag = s.spinner > 0 || s.fallback > 0 ? "  <-- spinner/fallback seen" : "";
  // The demo start is a cold load from "/" into the app, where the route
  // fallback is by design; every later step is in-app navigation.
  if (via !== "demo") {
    check(s.spinner === 0 && s.fallback === 0, `${width} ${via} -> ${routePath}: spinner frames ${s.spinner}, fallback frames ${s.fallback} of ${s.frames}`);
  }
  console.log(
    `nav ${width} ${via.padEnd(8)} ${routePath.padEnd(22)} frames ${String(s.frames).padStart(3)} spinner ${s.spinner} fallback ${s.fallback}${flag}`,
  );
}

// Starts the demo itself when it has no `token`; returns the session token.
// The demo endpoint allows 5 starts an hour per IP, so the 390 pass reuses
// the 1440 pass's session instead of spending a second start.
async function walkApp(browser, baseUrl, width, outDir, consoleErrors, token) {
  const context = await newContext(browser, { width, theme: "dark" });
  await context.addInitScript(installFrameSampler);
  if (token) {
    await context.addInitScript((t) => window.localStorage.setItem("sibling_core_token", t), token);
  }
  const page = await context.newPage();
  watchConsole(page, `app walk ${width}`, consoleErrors);
  const appRequests = [];
  page.on("request", (req) => appRequests.push(req.url()));
  let demoLimited = false;
  page.on("response", (res) => {
    if (res.url().endsWith("/auth/demo") && res.status() === 429) demoLimited = true;
  });
  const tag = `dark-${width}`;

  // A fresh demo session opens the product tour, which dims the page and
  // steers the route; skipping it is what a visitor does to explore, and
  // it keeps the captures of each route clear.
  const skipTour = async () => {
    await page.getByRole("button", { name: "Skip tour" }).click({ timeout: 10000 });
    await page.getByRole("button", { name: "Skip tour" }).waitFor({ state: "detached" });
  };

  if (token) {
    await page.goto(`${baseUrl}/app`, { waitUntil: "networkidle" });
    await waitForRouteRendered(page);
    await skipTour();
  } else {
    // Start the one-click demo from "/". The hero's button and the footer's
    // link both start it; the first match is enough.
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    await resetSampler(page);
    await page.getByRole("button", { name: /^try the (live )?demo$/i }).first().click();
    await page.waitForURL("**/app", { timeout: 30000 }).catch((err) => {
      if (demoLimited) {
        throw new Error("The demo start returned 429: the API allows 5 demo starts per hour per IP. Wait for the limit to clear and run again.");
      }
      throw err;
    });
    await recordStep(page, width, "demo", "/app (demo start)");
    token = await page.evaluate(() => window.localStorage.getItem("sibling_core_token"));
    await skipTour();
  }

  const goByNav = async (route) => {
    await resetSampler(page);
    const tabBar = page.locator(".MuiBottomNavigation-root");
    if (width === 1440) {
      await page.locator(`nav a[aria-label="${route.label}"]`).click();
    } else if (route.tab) {
      await tabBar.getByRole("button", { name: route.label }).click();
    } else {
      await tabBar.getByRole("button", { name: "More" }).click();
      await page.locator(".MuiDrawer-paper").getByRole("button", { name: route.label, exact: true }).click();
    }
    await page.waitForURL(`**${route.path}`, { timeout: 15000 });
    await recordStep(page, width, width === 1440 ? "sidebar" : route.tab ? "tab bar" : "More", route.path);
  };

  // Every route once by navigation (Dashboard again last, to go back to
  // where it started), and the emergency card from Parents.
  for (const route of [...APP_ROUTES, APP_ROUTES[0]]) {
    await goByNav(route);
    if (route.path === "/parents") {
      await resetSampler(page);
      await page.getByRole("link", { name: "Emergency card" }).first().click();
      await page.waitForURL("**/parents/*/card", { timeout: 15000 });
      await recordStep(page, width, "link", "/parents/:id/card");
    }
  }

  // Direct loads: a full page load of every route, as a bookmark would do.
  // Each app route is captured once, at 1440 dark.
  const directRoutes = [...APP_ROUTES, { path: "/parents/:id/card", file: "app-emergency-card" }];
  for (const route of directRoutes) {
    let url = route.path;
    if (route.path.includes(":id")) {
      // The card's URL is the one the Parents page linked to a moment ago.
      await page.goto(`${baseUrl}/parents`, { waitUntil: "networkidle" });
      await waitForRouteRendered(page);
      const cardLink = page.getByRole("link", { name: "Emergency card" }).first();
      await cardLink.waitFor({ state: "visible", timeout: 15000 }); // after the parents load
      url = await cardLink.getAttribute("href");
    }
    await page.goto(`${baseUrl}${url}`, { waitUntil: "networkidle" });
    await waitForRouteRendered(page);
    // A redirect to /login or the 404 page renders too; only the route itself counts.
    check(new URL(page.url()).pathname === url, `${route.path} ${tag} direct load: ended on ${new URL(page.url()).pathname}, expected ${url}`);
    await waitForFonts(page);
    await assertNoHorizontalScroll(page, `${route.path} ${tag} direct load`);
    console.log(`direct ${width} ${route.path.padEnd(20)} rendered`);
    if (width === 1440) {
      await page.waitForTimeout(SETTLE_MS);
      await page.screenshot({ path: path.join(outDir, `${route.file}-${tag}.png`), fullPage: true });
      console.log(`done: ${route.file} ${tag}`);
    }
  }
  // Positive control for the "/" check: the chunk-name prefixes it forbids
  // must match what this walk actually fetched, so a renamed chunk can't
  // make that check pass with nothing behind it. NotFoundPage is the one
  // name the walk never visits.
  for (const name of APP_CHUNK_NAMES.filter((n) => n !== "NotFoundPage")) {
    check(
      appRequests.some((url) => isChunk(url, name)),
      `app walk ${width}: no JS chunk named ${name}-* was requested, so the "/" app-chunk check can't see it`,
    );
  }
  await context.close();
  return token;
}

// ---------------------------------------------------------------- main

async function run(baseUrl, outDir) {
  await mkdir(outDir, { recursive: true });
  const consoleErrors = [];

  await checkServedBuild(baseUrl);

  const browser = await chromium.launch({ channel: "chromium" });
  try {
    for (const theme of THEMES) {
      for (const width of WIDTHS) {
        for (const route of ROUTES) {
          await capturePublicRoute(browser, baseUrl, route, theme, width, outDir, consoleErrors);
        }
        await captureHero(browser, baseUrl, theme, width, outDir, consoleErrors);
      }
    }
    let demoToken;
    for (const width of WIDTHS) {
      demoToken = await walkApp(browser, baseUrl, width, outDir, consoleErrors, demoToken);
    }
  } finally {
    await browser.close();
  }

  const flagged = navLog.filter((s) => s.spinner > 0 || s.fallback > 0);
  console.log(`\nNavigation steps: ${navLog.length}, ${flagged.length} showed a spinner or the route fallback`);
  for (const s of flagged) {
    console.log(`  ${s.via === "demo" ? "logged" : "FAILED"}: ${s.width} ${s.via} -> ${s.route}: spinner ${s.spinner}, fallback ${s.fallback} of ${s.frames} frames`);
  }

  for (const err of consoleErrors) failures.push(`console error: ${err}`);
  if (failures.length > 0) {
    console.error(`\nFAILED (${failures.length}):`);
    for (const f of failures) console.error(`  ${f}`);
    process.exit(1);
  }
  console.log("\nAll assertions passed.");
}

const [baseUrl, outDir] = process.argv.slice(2);
if (!baseUrl || !outDir) {
  console.error("Usage: node scripts/screenshot-phase5e.mjs <baseUrl> <outDir>");
  process.exit(1);
}
run(baseUrl, outDir).catch((err) => {
  console.error(err);
  process.exit(1);
});

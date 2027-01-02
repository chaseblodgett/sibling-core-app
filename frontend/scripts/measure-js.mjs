#!/usr/bin/env node
// Phase 5e JS-weight measurement. Loads <url> in Chromium (390x844 mobile
// viewport, fresh context, no cache), waits for networkidle, and records
// every .js response: URL, raw (decoded) bytes, and gzip bytes (node zlib
// gzipSync, default level, so the number is the same whether or not the
// server compresses). Prints the "at load" table and total, then scrolls
// to the bottom in steps, waits for networkidle again and prints the
// "after scroll" total with the newly fetched chunks. Also lists any
// request to Google's identity / font hosts, and flags chunks named after
// an app page or layout (those should only load on their own routes).
// Requires a production preview already running at <url>.
//
// Usage:
//   node scripts/measure-js.mjs <url> [--json out.json]

import { chromium } from "playwright";
import { gzipSync } from "node:zlib";
import { writeFile } from "node:fs/promises";

const VIEWPORT = { width: 390, height: 844 };
const SCROLL_STEP = 600;
const SCROLL_PAUSE_MS = 150;
const SETTLE_MS = 500;

const THIRD_PARTY_HOSTS = [
  "accounts.google.com",
  "fonts.googleapis.com",
  "fonts.gstatic.com",
];

const APP_CHUNK_NAMES = [
  "DashboardPage", "FamilyPage", "ParentsPage", "EmergencyCardPage",
  "TasksPage", "CalendarPage", "ExpensesPage", "DocumentsPage",
  "SettingsPage", "NotFoundPage", "Layout", "ProtectedRoute",
  "LoginPage", "SignupPage", "AboutPage", "PrivacyPage", "TermsPage",
];

const args = process.argv.slice(2);
const jsonIdx = args.indexOf("--json");
const jsonOut = jsonIdx >= 0 ? args[jsonIdx + 1] : null;
if (jsonIdx >= 0) args.splice(jsonIdx, 2);
const url = args[0];
if (!url) {
  console.error("Usage: node scripts/measure-js.mjs <url> [--json out.json]");
  process.exit(1);
}

const kb = (n) => (n / 1024).toFixed(1).padStart(8) + " KiB";
const fileName = (u) => new URL(u).pathname.split("/").pop();

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: VIEWPORT });
const page = await context.newPage();

const chunks = []; // { url, raw, gz, phase }
const thirdParty = new Set();
const pending = [];
let phase = "load";

page.on("request", (req) => {
  const host = new URL(req.url()).hostname;
  if (THIRD_PARTY_HOSTS.includes(host)) thirdParty.add(`${host}  ${req.url()}`);
});
page.on("response", (res) => {
  const u = res.url();
  if (!new URL(u).pathname.endsWith(".js")) return;
  const p = phase;
  pending.push(
    res.body().then((buf) => {
      chunks.push({ url: u, raw: buf.length, gz: gzipSync(buf).length, phase: p });
    }).catch((err) => {
      // Left out of the totals, so say so rather than under-count silently.
      console.error(`warning: couldn't read ${u} (${err.message}); not counted`);
    }),
  );
});

await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(SETTLE_MS);
await Promise.all(pending);

phase = "scroll";
const height = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y <= height; y += SCROLL_STEP) {
  await page.evaluate((top) => window.scrollTo(0, top), y);
  await page.waitForTimeout(SCROLL_PAUSE_MS);
}
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await page.waitForLoadState("networkidle");
await page.waitForTimeout(SETTLE_MS);
await Promise.all(pending);
await browser.close();

function printTable(title, rows) {
  console.log(`\n${title}`);
  console.log(`${"file".padEnd(48)}${"raw".padStart(12)}${"gzip".padStart(12)}`);
  for (const c of [...rows].sort((a, b) => b.gz - a.gz)) {
    console.log(`${fileName(c.url).padEnd(48)}${kb(c.raw)}${kb(c.gz)}`);
  }
}
const sum = (rows, k) => rows.reduce((t, c) => t + c[k], 0);

const atLoad = chunks.filter((c) => c.phase === "load");
const afterScroll = chunks.filter((c) => c.phase === "scroll");

console.log(`URL: ${url}  (viewport ${VIEWPORT.width}x${VIEWPORT.height})`);
printTable("JS at load", atLoad);
console.log(`TOTAL at load: ${atLoad.length} files, raw ${kb(sum(atLoad, "raw")).trim()}, gzip ${kb(sum(atLoad, "gz")).trim()}`);

if (afterScroll.length) printTable("New JS after scroll", afterScroll);
else console.log("\nNo new JS after scroll.");
const all = [...atLoad, ...afterScroll];
console.log(`TOTAL after scroll: ${all.length} files, raw ${kb(sum(all, "raw")).trim()}, gzip ${kb(sum(all, "gz")).trim()}`);

console.log("\nThird-party requests (Google identity / fonts):");
if (thirdParty.size) for (const t of thirdParty) console.log(`  ${t}`);
else console.log("  none");

const flagged = all.filter((c) => APP_CHUNK_NAMES.some((n) => fileName(c.url).startsWith(n)));
console.log("\nApp page/layout chunks loaded:");
if (flagged.length) for (const c of flagged) console.log(`  FLAG ${fileName(c.url)}`);
else console.log("  none");

if (jsonOut) {
  await writeFile(jsonOut, JSON.stringify({
    url, atLoad, afterScroll, thirdParty: [...thirdParty],
    totals: {
      loadRaw: sum(atLoad, "raw"), loadGz: sum(atLoad, "gz"),
      scrollRaw: sum(all, "raw"), scrollGz: sum(all, "gz"),
    },
  }, null, 2));
}

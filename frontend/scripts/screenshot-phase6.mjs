#!/usr/bin/env node
// Phase 6 (auth and account flows) screenshots. For each theme (dark, light)
// at 1440x900 and a real 390x844 mobile viewport (isMobile, hasTouch, 2x) it
// captures every state the phase ships:
//   /login            empty, blur errors, caps lock, wrong password, lockout,
//                     submitting
//   /signup           empty, blur errors, caps lock, strength weak / okay / strong,
//                     submitting, email taken (409)
//   /forgot-password  empty, sent
//   /reset-password   valid token, password-rule error (link survives),
//                     expired or used link
//   /settings         real account: full page, password section with the
//                     meter filled, delete dialog, sole-owner block;
//                     demo account: full page (no password or delete controls)
// Files are named <route>-<state>-<theme>-<width>.png in <outDir>.
//
// Needs the app on :5173 and the API on :8080, both from this worktree, with
// the API's dev mailer logging reset links (RESEND_API_KEY blank) to the file
// given by --api-log, as `mailer(dev): password reset link for <email>: <url>`.
//
// Rate limits: the API's per-IP limits live in memory (login 10/15min,
// signup 5/hour, forgot 5/hour, reset 10/hour, demo 5/hour), and four
// theme x size combos would trip them. Pass --restart-api <script> and the
// script runs `<script> <api-log>` before each combo and again before the
// lockout capture, which clears the limiter. Use
// frontend/scripts/phase6-restart-api.sh: it kills only the process
// listening on :8080, rebuilds and starts the API from backend/api with
// RESEND_API_KEY blanked (so reset links go to the api log), and waits for
// /health. Without --restart-api the script still runs but warns, and will
// hit 429s partway through. Restarting truncates the api log, so reset links
// are read fresh after each request.
//
// Accounts are throwaway (p6-shot-<timestamp>-<n>@example.com), created
// through the API. The demo session is created once and reused by every combo.
//
// Usage (from frontend/):
//   node scripts/screenshot-phase6.mjs --api-log <path> [--restart-api <script>]
//        [--out <dir>] [--base <url>] [--api <url>] [--only <group,...>]
// --api-log (or CARETREE_API_LOG) is required: the file the API's stdout goes
// to. --only limits the run to some of: login, signup, forgot, reset, settings.
// Full run:
//   node scripts/screenshot-phase6.mjs --api-log /tmp/caretree-api.log \
//        --restart-api scripts/phase6-restart-api.sh

import { chromium } from "playwright";
import { execFile } from "node:child_process";
import http from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}
const BASE = arg("base", "http://localhost:5173").replace(/\/+$/, "");
const API = arg("api", "http://localhost:8080/api/v1").replace(/\/+$/, "");
const OUT = path.resolve(arg("out", path.join(here, "../../docs/screenshots/phase-6")));
const API_LOG = arg("api-log", process.env.CARETREE_API_LOG);
const RESTART_API = arg("restart-api", "");
const ONLY = arg("only", "").split(",").filter(Boolean);
if (!API_LOG) {
  console.error(
    "Usage: node scripts/screenshot-phase6.mjs --api-log <path> [--restart-api <script>] [--only <groups>]\n" +
      "--api-log (or CARETREE_API_LOG) is the file the API's stdout is written to; reset links are read from it.",
  );
  process.exit(2);
}
if (!RESTART_API) {
  console.warn("Warning: no --restart-api, so the API's per-IP rate limits are never reset; expect 429s across combos.");
}

const WIDTHS = [1440, 390];
const THEMES = ["dark", "light"];
const SETTLE_MS = 450;
const STAMP = Date.now();
const PASSWORD = "Harbor-Lantern-42";
const STRONG = "Correct-Horse-Battery-9!";
const THEME_KEY = "caretree-theme-mode";
const TOKEN_KEY = "sibling_core_token";

let emailCount = 0;
const newEmail = () => `p6-shot-${STAMP}-${++emailCount}@example.com`;

// ------------------------------------------------------------------- API

// node:http with no keep-alive: the restart script kills every process with a
// socket on :8080 (`lsof -ti tcp:8080`), clients included, so neither this
// process nor the browser may hold one open across a restart.
function api(method, route, { token, body } = {}) {
  const payload = body ? JSON.stringify(body) : null;
  const url = new URL(`${API}${route}`);
  return new Promise((resolve, reject) => {
    const req = http.request(
      url,
      {
        method,
        agent: false,
        headers: {
          Connection: "close",
          ...(payload ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        let text = "";
        res.on("data", (d) => (text += d));
        res.on("end", () => {
          let json = null;
          try {
            json = text ? JSON.parse(text) : null;
          } catch {
            // not JSON
          }
          resolve({ status: res.statusCode, json });
        });
      },
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function must(label, promise, ok = [200, 201, 202]) {
  const r = await promise;
  if (!ok.includes(r.status)) throw new Error(`${label}: HTTP ${r.status} ${JSON.stringify(r.json)}`);
  return r.json;
}

async function signup(email, first = "Maren", last = "Ellis") {
  return must(
    `signup ${email}`,
    api("POST", "/auth/signup", {
      body: { email, password: PASSWORD, first_name: first, last_name: last },
    }),
  );
}

let browser;
async function restartApi() {
  if (!RESTART_API) return;
  await browser?.close();
  await run(RESTART_API, [API_LOG]);
  browser = await chromium.launch();
}

// The newest dev reset link for an email, polled from the API's log.
async function resetLinkFor(email) {
  const re = new RegExp(`password reset link for ${email.replace(/[.+]/g, "\\$&")}: (https?://[^\\s"\\\\]+)`, "g");
  for (let i = 0; i < 40; i++) {
    const text = await readFile(API_LOG, "utf8").catch(() => "");
    const matches = [...text.matchAll(re)];
    if (matches.length) {
      const u = new URL(matches[matches.length - 1][1]);
      return `${u.pathname}${u.search}`;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`no reset link for ${email} in ${API_LOG}`);
}

// ---------------------------------------------------------------- browser

const heightFor = (w) => (w === 390 ? 844 : 900);

async function newContext(browser, { theme, width, token }) {
  const mobile = width === 390 ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {};
  const context = await browser.newContext({
    viewport: { width, height: heightFor(width) },
    timezoneId: "UTC",
    colorScheme: theme,
    reducedMotion: "reduce",
    ...mobile,
  });
  await context.addInitScript(
    ([themeKey, mode, tokenKey, tok]) => {
      window.localStorage.setItem(themeKey, mode);
      if (tok) window.localStorage.setItem(tokenKey, tok);
      // A demo session opens a product tour that dims and navigates away.
      window.localStorage.setItem("caretree-demo-tour-seen", "true");
    },
    [THEME_KEY, theme, TOKEN_KEY, token ?? null],
  );
  return context;
}

async function withPage(opts, fn) {
  const context = await newContext(browser, opts);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await fn(page);
  } finally {
    await context.close();
  }
  return errors;
}

async function open(page, route) {
  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(SETTLE_MS);
}

const captured = [];
async function shot(page, route, state, ctx, { full = true } = {}) {
  await page.waitForTimeout(SETTLE_MS);
  const name = `${route}-${state}-${ctx.theme}-${ctx.width}.png`;
  if (full) {
    // Grow the viewport to the page's height rather than use fullPage, which
    // leaves fixed chrome (the sidebar, the mobile tab bar and add button)
    // stranded partway down the capture.
    const { width, height } = page.viewportSize();
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    if (h > height) {
      await page.setViewportSize({ width, height: h });
      await page.waitForTimeout(SETTLE_MS);
    }
    await page.screenshot({ path: path.join(OUT, name) });
    if (h > height) await page.setViewportSize({ width, height });
  } else {
    await page.screenshot({ path: path.join(OUT, name) });
  }
  captured.push({ name, route, state });
  console.log(`  ${name}`);
}

const field = (page, label) => page.getByLabel(label, { exact: true }).first();

// Caps Lock: Chromium's synthetic key presses don't flip the modifier that
// getModifierState("CapsLock") reads, so send the keydown with it set. The
// input must keep focus and no later key event may clear it.
async function capsLock(page, label) {
  const input = field(page, label);
  await input.click();
  await input.evaluate((el) =>
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "A", code: "KeyA", modifierCapsLock: true, bubbles: true })),
  );
  await page.getByText("Caps Lock is on").waitFor({ state: "visible", timeout: 3000 });
}

// Holds the next request to `pattern` open so the form sits in "submitting".
// Returns a release function that aborts it after the capture.
async function holdRequest(page, pattern) {
  let release;
  const gate = new Promise((r) => (release = r));
  await page.route(pattern, async (route) => {
    await gate;
    await route.abort().catch(() => {});
  });
  return async () => {
    release();
    await page.waitForTimeout(100);
    await page.unroute(pattern).catch(() => {});
  };
}

// ----------------------------------------------------------------- groups

async function loginStates(ctx, accts) {
  console.log(" /login");
  await withPage(ctx, async (page) => {
    await open(page, "/login");
    await shot(page, "login", "empty", ctx);

    await field(page, "Email").click();
    await field(page, "Password").click();
    await page.getByRole("heading", { level: 1 }).click();
    await shot(page, "login", "blur-errors", ctx);

    await open(page, "/login");
    await field(page, "Email").fill(accts.spare.email);
    await field(page, "Password").fill("not-their-password");
    await capsLock(page, "Password");
    await shot(page, "login", "caps-lock", ctx);

    // Wrong password: a friendly server error.
    await open(page, "/login");
    await field(page, "Email").fill(accts.spare.email);
    await field(page, "Password").fill("not-their-password");
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await page.getByRole("alert").first().waitFor({ timeout: 5000 });
    await shot(page, "login", "server-error", ctx);

    // Submitting: hold the request open.
    await open(page, "/login");
    await field(page, "Email").fill(accts.spare.email);
    await field(page, "Password").fill(PASSWORD);
    const release = await holdRequest(page, "**/auth/login");
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await page.waitForTimeout(300);
    await shot(page, "login", "submitting", ctx);
    await release();
  });

  // Lockout: five wrong attempts on one email (over the API), then the sixth
  // through the form. Restart first so the per-IP count starts clean.
  await restartApi();
  for (let i = 0; i < 5; i++) {
    await api("POST", "/auth/login", { body: { email: accts.lockout.email, password: `wrong-${i}-password` } });
  }
  await withPage(ctx, async (page) => {
    await open(page, "/login");
    await field(page, "Email").fill(accts.lockout.email);
    await field(page, "Password").fill("wrong-6-password");
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await page.getByText(/Too many tries/).first().waitFor({ timeout: 5000 });
    await shot(page, "login", "lockout", ctx);
  });
}

async function signupStates(ctx, accts) {
  console.log(" /signup");
  await withPage(ctx, async (page) => {
    await open(page, "/signup");
    await shot(page, "signup", "empty", ctx);

    await field(page, "First name").click();
    await field(page, "Last name").click();
    await field(page, "Email").fill("maren@");
    await field(page, "Password").fill("abc");
    await field(page, "First name").click();
    await page.getByRole("heading", { level: 1 }).click();
    await shot(page, "signup", "blur-errors", ctx);

    await open(page, "/signup");
    await field(page, "Password").fill("abc12345");
    await page.getByRole("heading", { level: 1 }).click();
    await shot(page, "signup", "strength-okay", ctx);

    // Under 8 characters: the lowest label, an empty bar and an unmet rule.
    await field(page, "Password").fill("abc123");
    await page.getByRole("heading", { level: 1 }).click();
    await shot(page, "signup", "strength-weak", ctx);

    await field(page, "Password").fill(STRONG);
    await page.getByRole("heading", { level: 1 }).click();
    await shot(page, "signup", "strength-strong", ctx);

    await open(page, "/signup");
    await field(page, "Password").fill("abc12345");
    await capsLock(page, "Password");
    await shot(page, "signup", "caps-lock", ctx);

    // Submitting: a valid, unused address; the request is aborted after.
    await open(page, "/signup");
    await field(page, "First name").fill("Maren");
    await field(page, "Last name").fill("Ellis");
    await field(page, "Email").fill(newEmail());
    await field(page, "Password").fill(STRONG);
    const release = await holdRequest(page, "**/auth/signup");
    await page.getByRole("button", { name: /^Create account$|^Sign up$/ }).click();
    await page.waitForTimeout(300);
    await shot(page, "signup", "submitting", ctx);
    await release();

    // 409: the email already has an account.
    await open(page, "/signup");
    await field(page, "First name").fill("Maren");
    await field(page, "Last name").fill("Ellis");
    await field(page, "Email").fill(accts.spare.email);
    await field(page, "Password").fill(STRONG);
    await page.getByRole("button", { name: /^Create account$|^Sign up$/ }).click();
    await page.getByRole("alert").first().waitFor({ timeout: 5000 });
    await shot(page, "signup", "email-taken", ctx);
  });
}

async function forgotStates(ctx, accts) {
  console.log(" /forgot-password");
  await withPage(ctx, async (page) => {
    await open(page, "/forgot-password");
    await shot(page, "forgot-password", "empty", ctx);

    await field(page, "Email").fill(accts.spare.email);
    await page.getByRole("button", { name: "Send reset link" }).click();
    await page.getByText(/reset link is on its way/i).first().waitFor({ timeout: 5000 });
    await shot(page, "forgot-password", "sent", ctx);
  });
}

async function resetStates(ctx, accts) {
  console.log(" /reset-password");
  const { email } = accts.reset;
  await must("forgot", api("POST", "/auth/password/forgot", { body: { email } }));
  const link = await resetLinkFor(email);

  await withPage(ctx, async (page) => {
    await open(page, link);
    await shot(page, "reset-password", "valid", ctx);

    // A rule only the server checks: the email as the password. The link
    // stays usable and the form stays put.
    await field(page, "New password").fill(email);
    await field(page, "Confirm new password").fill(email);
    await page.getByRole("button", { name: "Save new password" }).click();
    await page.locator("#" + (await field(page, "New password").getAttribute("id")) + "-helper-text").waitFor({ timeout: 5000 });
    await shot(page, "reset-password", "rule-error", ctx);
  });

  // Spend the link through the API, then try it in the form.
  const token = new URL(link, BASE).searchParams.get("token");
  await must("reset", api("POST", "/auth/password/reset", { body: { token, password: STRONG } }), [200, 204]);
  await withPage(ctx, async (page) => {
    await open(page, link);
    await field(page, "New password").fill(PASSWORD);
    await field(page, "Confirm new password").fill(PASSWORD);
    await page.getByRole("button", { name: "Save new password" }).click();
    await page.getByText(/expired or was already used/).first().waitFor({ timeout: 5000 });
    await shot(page, "reset-password", "expired", ctx);
  });
}

async function settingsStates(ctx, accts, demoToken) {
  console.log(" /settings");
  await withPage({ ...ctx, token: accts.owner.token }, async (page) => {
    await open(page, "/settings");
    await page.getByRole("heading", { name: "Settings", level: 1 }).waitFor();
    await shot(page, "settings", "full", ctx);

    await field(page, "Current password").fill(PASSWORD);
    await field(page, "New password").fill(STRONG);
    await field(page, "New password").blur();
    await shot(page, "settings", "password-meter", ctx);

    await page.getByRole("button", { name: "Delete account" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    await shot(page, "settings", "delete-dialog", ctx, { full: false });

    await dialog.getByLabel("Type your email to confirm").fill(accts.owner.email);
    await dialog.getByLabel("Current password").fill(PASSWORD);
    await dialog.getByRole("button", { name: "Delete account" }).click();
    await dialog.getByText("Go to Family").waitFor({ timeout: 5000 });
    await shot(page, "settings", "sole-owner", ctx, { full: false });
  });

  await withPage({ ...ctx, token: demoToken }, async (page) => {
    await open(page, "/settings");
    await page.getByRole("heading", { name: "Settings", level: 1 }).waitFor();
    const controls = await page.getByRole("button", { name: /Delete account|Change password/ }).count();
    if (controls) throw new Error("demo settings shows password or delete controls");
    await shot(page, "settings", "demo", ctx);
  });
}

// ------------------------------------------------------------------- main

async function seed() {
  const spare = { email: newEmail() };
  await signup(spare.email);
  const lockout = { email: newEmail() };
  await signup(lockout.email);

  const reset = { email: newEmail() };
  await signup(reset.email);

  // Owner A, with member B in the same family, so A is the sole owner.
  const owner = { email: newEmail() };
  const a = await signup(owner.email, "Maren", "Ellis");
  owner.token = a.token;
  const b = await signup(newEmail(), "Theo", "Ellis");
  const family = await must("family", api("POST", "/families", { token: a.token, body: { name: "The Ellis family" } }));
  await must("join", api("POST", "/families/join", { token: b.token, body: { invite_code: family.invite_code } }));
  return { spare, lockout, reset, owner };
}

async function main() {
  await mkdir(OUT, { recursive: true });
  browser = await chromium.launch();
  const failures = [];
  let demoToken;
  try {
    for (const theme of THEMES) {
      for (const width of WIDTHS) {
        const ctx = { theme, width };
        console.log(`${theme} ${width}`);
        await restartApi();
        if (!demoToken) {
          const demo = await must("demo", api("POST", "/auth/demo"));
          demoToken = demo.token;
        }
        // Seeding uses all five of the hour's signups, so clear the limiter
        // again before the forms' own requests.
        const accts = await seed();
        await restartApi();
        const groups = { login: loginStates, signup: signupStates, forgot: forgotStates, reset: resetStates };
        for (const [key, group] of Object.entries(groups)) {
          if (ONLY.length && !ONLY.includes(key)) continue;
          try {
            await group(ctx, accts);
          } catch (err) {
            failures.push(`${theme}-${width} ${group.name}: ${err.message}`);
            console.error(`  FAILED ${group.name}: ${err.message}`);
          }
        }
        if (ONLY.length && !ONLY.includes("settings")) continue;
        try {
          await settingsStates(ctx, accts, demoToken);
        } catch (err) {
          failures.push(`${theme}-${width} settingsStates: ${err.message}`);
          console.error(`  FAILED settingsStates: ${err.message}`);
        }
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${captured.length} captures in ${OUT}`);
  if (failures.length) {
    console.error(`\n${failures.length} failure(s):\n${failures.join("\n")}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

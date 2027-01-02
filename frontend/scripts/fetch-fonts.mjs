#!/usr/bin/env node
// Downloads the self-hosted fonts into public/fonts/ (Phase 5e). Asks
// Google Fonts' css2 endpoint for axis ranges (Inter wght 400..700,
// Fraunces opsz 9..144 + wght 500..600), which returns one variable woff2
// per unicode subset, and keeps only the `latin` one. Google serves the
// whole wght axis (100..900) whatever range is asked for, so fontTools then
// crops it to the range the theme uses, which takes about 24 KB off what
// every first visit preloads. Fraunces' opsz axis is never cropped. Also
// fetches each family's OFL licence text from the google/fonts repo, because
// the OFL requires it to ship with the font files. The @font-face rules that
// point at these files live inline in index.html, with the same weights.
//
// Neither licence declares a Reserved Font Name, so the cropped files may
// keep the family's name (OFL clause 3). The script stops if that changes.
//
// Needs Python with fontTools; these versions reproduce the committed files:
//   python3 -m venv /tmp/fonts-venv
//   /tmp/fonts-venv/bin/pip install fonttools==4.60.1 brotli==1.1.0
//
// Usage (from frontend/):
//   PYTHON=/tmp/fonts-venv/bin/python node scripts/fetch-fonts.mjs

import { execFileSync } from "node:child_process";
import { mkdir, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// A modern Chrome UA makes css2 answer with woff2 sources.
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

const FAMILIES = [
  {
    file: "inter-latin.woff2",
    wght: "400:700",
    css: "https://fonts.googleapis.com/css2?family=Inter:wght@400..700&display=swap",
    licence: "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/OFL.txt",
    licenceFile: "Inter-OFL.txt",
  },
  {
    file: "fraunces-latin.woff2",
    wght: "500:600",
    css: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500..600&display=swap",
    licence: "https://raw.githubusercontent.com/google/fonts/main/ofl/fraunces/OFL.txt",
    licenceFile: "Fraunces-OFL.txt",
  },
];

const PYTHON = process.env.PYTHON ?? "python3";

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "fonts");
await mkdir(outDir, { recursive: true });

async function get(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res;
}

for (const family of FAMILIES) {
  const css = await (await get(family.css, { "User-Agent": UA })).text();
  // Each block is preceded by a `/* subset */` comment.
  const blocks = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g)];
  const latin = blocks.find((b) => b[1] === "latin");
  const src = latin?.[2].match(/url\(([^)]+)\)/)?.[1];
  if (!src) throw new Error(`no latin woff2 in css for ${family.file}`);
  const bytes = Buffer.from(await (await get(src)).arrayBuffer());
  const text = await (await get(family.licence)).text();
  // The copyright line is where the OFL has a family list its reserved names.
  if (/reserved font name/i.test(text.split("This Font Software is licensed")[0])) {
    throw new Error(`${family.licenceFile} now declares a Reserved Font Name; a cropped file can't keep it`);
  }

  // Cropped beside the real file and then moved over it, so a failure (no
  // fontTools, say) never leaves an uncropped font in its place.
  const out = path.join(outDir, family.file);
  const temp = `${out}.tmp`;
  try {
    await writeFile(temp, bytes);
    // An axis that isn't named here is kept in full.
    execFileSync(PYTHON, [
      "-m", "fontTools.varLib.instancer", temp, `wght=${family.wght}`, "--no-recalc-timestamp", "--quiet", "-o", temp,
    ], { stdio: "inherit" });
    await rename(temp, out);
  } finally {
    await rm(temp, { force: true });
  }
  await writeFile(path.join(outDir, family.licenceFile), text);
  console.log(`${family.file}: ${bytes.length} bytes, ${(await stat(out)).size} after cropping wght to ${family.wght}`);
  console.log(`  unicode-range: ${latin[2].match(/unicode-range:\s*([^;]+);/)?.[1]}`);
}

#!/usr/bin/env node
// Downloads the self-hosted fonts into public/fonts/ (Phase 5e). Asks
// Google Fonts' css2 endpoint for axis ranges (Inter wght 400..700,
// Fraunces opsz 9..144 + wght 500..600), which returns one variable woff2
// per unicode subset, and keeps only the `latin` one. The files are not
// cropped to those ranges: Google serves the full wght 100..900 axis (and
// Fraunces' opsz 9..144), and the @font-face weight ranges in index.html
// are what limit which weights get used. Also fetches each
// family's OFL licence text from the google/fonts repo, because the OFL
// requires it to ship with the font files. The @font-face rules that point
// at these files live inline in index.html.
//
// Usage (from frontend/):
//   node scripts/fetch-fonts.mjs

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// A modern Chrome UA makes css2 answer with woff2 sources.
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

const FAMILIES = [
  {
    file: "inter-latin.woff2",
    css: "https://fonts.googleapis.com/css2?family=Inter:wght@400..700&display=swap",
    licence: "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/OFL.txt",
    licenceFile: "Inter-OFL.txt",
  },
  {
    file: "fraunces-latin.woff2",
    css: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500..600&display=swap",
    licence: "https://raw.githubusercontent.com/google/fonts/main/ofl/fraunces/OFL.txt",
    licenceFile: "Fraunces-OFL.txt",
  },
];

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
  await writeFile(path.join(outDir, family.file), bytes);
  console.log(`${family.file}: ${bytes.length} bytes`);
  console.log(`  unicode-range: ${latin[2].match(/unicode-range:\s*([^;]+);/)?.[1]}`);

  const text = await (await get(family.licence)).text();
  await writeFile(path.join(outDir, family.licenceFile), text);
}

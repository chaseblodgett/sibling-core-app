// Captures light and dark screenshots of the rendered email previews.
// Render the previews first (from backend/api: `go run ./cmd/emailpreview`),
// then run from frontend/: `node scripts/capture-emails.mjs`.
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../docs/emails')
const pages = fs.readdirSync(dir).filter((f) => f.endsWith('.html'))

const browser = await chromium.launch()
for (const scheme of ['light', 'dark']) {
  const context = await browser.newContext({
    viewport: { width: 700, height: 900 },
    colorScheme: scheme,
  })
  const page = await context.newPage()
  for (const file of pages) {
    await page.goto(pathToFileURL(path.join(dir, file)).href)
    const out = path.join(dir, `${path.basename(file, '.html')}-${scheme}.png`)
    await page.screenshot({ path: out, fullPage: true })
    console.log('wrote', out)
  }
  await context.close()
}
await browser.close()

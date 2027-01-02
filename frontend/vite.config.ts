import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import type { PluginOption, Plugin } from 'vite'

const FALLBACK_SITE_URL = 'http://localhost:4173'

// The signed-in app's routes: crawlers have nothing to index behind the login.
// robots.txt matches by prefix, so /app needs the $ (its end) or it would
// also block /apple-touch-icon.png. Nothing sits under /app.
const PRIVATE_PATHS = ['/app$', '/family', '/parents', '/tasks', '/calendar', '/expenses', '/documents', '/settings']
const PUBLIC_PATHS = ['/', '/about', '/privacy', '/terms', '/login', '/signup']

const robotsTxt = (siteUrl: string) =>
  ['User-agent: *', 'Allow: /', ...PRIVATE_PATHS.map((path) => `Disallow: ${path}`), '', `Sitemap: ${siteUrl}/sitemap.xml`, ''].join('\n')

// No lastmod or priority: there's no real value to put in them.
const sitemapXml = (siteUrl: string) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...PUBLIC_PATHS.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')

// Emits robots.txt and sitemap.xml into dist/, and serves the same strings
// from the dev server so both environments agree.
function siteFiles(siteUrl: string): Plugin {
  const files: Record<string, { source: string; type: string }> = {
    'robots.txt': { source: robotsTxt(siteUrl), type: 'text/plain; charset=utf-8' },
    'sitemap.xml': { source: sitemapXml(siteUrl), type: 'application/xml; charset=utf-8' },
  }
  return {
    name: 'caretree-site-files',
    generateBundle() {
      for (const [fileName, { source }] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source })
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = files[(req.url ?? '').split('?')[0].slice(1)]
        if (!file) return next()
        res.setHeader('Content-Type', file.type)
        res.end(file.source)
      })
    },
  }
}

// `ANALYZE=1 npm run build` also writes dist/stats.html, a treemap of what's
// in each chunk with gzip sizes. Imported only then, so a plain build doesn't
// need the package installed.
async function bundleVisualizer(): Promise<PluginOption> {
  if (!process.env.ANALYZE) return null
  const { visualizer } = await import('rollup-plugin-visualizer')
  return visualizer({
    template: 'treemap',
    gzipSize: true,
    filename: 'dist/stats.html',
    // Not the default, the working directory: in a worktree whose
    // node_modules is a link, that leaves the real absolute path in.
    projectRoot: /^.*\/frontend(?=\/)/,
  })
}

// https://vite.dev/config/
export default defineConfig(async ({ mode }) => {
  // index.html's canonical and og/twitter URLs have to be absolute, so they're
  // built from VITE_SITE_URL. It's normalized here (no trailing slash) and
  // written back to process.env before Vite loads env itself, so
  // %VITE_SITE_URL% in index.html and import.meta.env.VITE_SITE_URL in
  // useDocumentMeta always agree.
  const configured = loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL?.trim().replace(/\/+$/, '')
  if (!configured) {
    console.warn(`VITE_SITE_URL is not set; using ${FALLBACK_SITE_URL} for canonical and social URLs.`)
  }
  process.env.VITE_SITE_URL = configured || FALLBACK_SITE_URL

  return {
    plugins: [react(), siteFiles(process.env.VITE_SITE_URL), await bundleVisualizer()],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            // One chunk for everything main.tsx imports statically. By
            // default a module the entry shares with a lazy page goes into
            // a chunk of its own, and / took nearly 60 requests. Only code
            // that / already downloads can land here: `$initial` is worked
            // out after tree-shaking, so a page's own MUI components stay
            // in that page's chunks.
            //
            // The other two only merge small modules that would each be a
            // chunk of their own, without their dependencies (which stay
            // where they are, so nothing new loads with them), to keep the
            // request count and the entry's preload list down:
            // - garden: what the marketing page shares with the auth pages'
            //   brand panel (the hills, the play/pause icons). / loads it.
            // - authForms: the helpers the auth pages, Settings and the
            //   demo-convert dialog share. / never loads it.
            groups: [
              { name: 'initial', tags: ['$initial' as const] },
              { name: 'garden', test: /[\\/](GardenHills\.tsx|(PlayArrow|Pause)Outlined\.m?js)$/, includeDependenciesRecursively: false },
              {
                name: 'authForms',
                test: /src[\\/](api[\\/]account|hooks[\\/](useNoindex|useBlurValidation)|utils[\\/](authErrors|validation|password)|components[\\/](PasswordField|PasswordStrengthMeter))\.tsx?$/,
                includeDependenciesRecursively: false,
              },
            ],
          },
        },
      },
    },
  }
})

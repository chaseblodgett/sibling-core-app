import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const FALLBACK_SITE_URL = 'http://localhost:4173'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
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
    plugins: [react()],
  }
})

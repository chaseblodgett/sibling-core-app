import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { StrictMode, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import { onlyBackgroundLoadsPending } from "./appRoutes.ts";
import { AuthProvider } from "./context/AuthContext.tsx";
import { NotificationProvider } from "./context/NotificationContext.tsx";
import { ThemeModeProvider, useThemeMode } from "./context/ThemeModeContext.tsx";
import { buildTheme } from "./theme/theme.ts";

function ThemedApp() {
  const { mode } = useThemeMode();
  const theme = useMemo(() => buildTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <NotificationProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </NotificationProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

// A chunk that won't load usually means a redeploy replaced it while this
// tab was open, so reload to pick up the new build (Vite's documented
// remedy). A long-lived tab can meet several redeploys, but it never loops:
// at most one reload a minute, and only one for any given error, whose
// message names the chunk. A chunk that's missing for good is therefore
// tried once, and then RouteErrorBoundary shows its own Reload button. A
// background preload failing is left alone, since reloading then would yank
// the page away.
const RELOAD_KEY = "caretree-chunk-reload";
const RELOAD_GAP_MS = 60_000;
window.addEventListener("vite:preloadError", (event) => {
  if (onlyBackgroundLoadsPending()) return;
  const error = event.payload.message;
  try {
    const last: { at: number; errors: string[] } = JSON.parse(sessionStorage.getItem(RELOAD_KEY) ?? "null") ?? { at: 0, errors: [] };
    if (Date.now() - last.at < RELOAD_GAP_MS || last.errors.includes(error)) return;
    sessionStorage.setItem(RELOAD_KEY, JSON.stringify({ at: Date.now(), errors: [...last.errors, error] }));
  } catch {
    return; // no usable storage, no way to guard against a loop
  }
  window.location.reload();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeModeProvider>
      <ThemedApp />
    </ThemeModeProvider>
  </StrictMode>,
);

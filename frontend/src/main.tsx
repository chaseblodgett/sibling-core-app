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
// tab was open, so reload once to pick up the new build (Vite's documented
// remedy). Once per tab session, so a real outage can't loop: after that,
// RouteErrorBoundary shows its own Reload button. A background preload
// failing is left alone, since reloading then would yank the page away.
const RELOAD_FLAG = "caretree-chunk-reload";
window.addEventListener("vite:preloadError", () => {
  if (onlyBackgroundLoadsPending()) return;
  try {
    if (sessionStorage.getItem(RELOAD_FLAG)) return;
    sessionStorage.setItem(RELOAD_FLAG, "1");
  } catch {
    return; // no storage, no way to guard against a loop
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

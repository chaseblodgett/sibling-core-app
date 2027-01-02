import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { StrictMode, useLayoutEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import { AuthProvider } from "./context/AuthContext.tsx";
import { NotificationProvider } from "./context/NotificationContext.tsx";
import { ThemeModeProvider, useThemeMode } from "./context/ThemeModeContext.tsx";
import { buildTheme } from "./theme/theme.ts";

function ThemedApp() {
  const { mode } = useThemeMode();
  const theme = useMemo(() => buildTheme(mode), [mode]);

  // index.html has one theme-color per OS setting, and the browser picks by
  // that alone. Both get the page background of the mode in use, so the
  // browser's bar matches the page when the visitor chose the other mode.
  useLayoutEffect(() => {
    for (const tag of document.head.querySelectorAll('meta[name="theme-color"]')) {
      tag.setAttribute("content", theme.palette.background.default);
    }
  }, [theme]);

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

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeModeProvider>
      <ThemedApp />
    </ThemeModeProvider>
  </StrictMode>,
);

import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Logo } from "../Logo";
import { ThemeToggleButton } from "../ThemeToggleButton";
import { AuthBrandPanel } from "./AuthBrandPanel";

interface AuthLayoutProps {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
}

/**
 * The frame for /login and /signup (DESIGN.md › Auth layout): from `md` up,
 * the brand panel on the left and the form centred on the right; below it,
 * the logo above the form and no panel.
 */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: "100dvh",
        bgcolor: "background.default",
        display: "grid",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "5fr 7fr" },
      }}
    >
      <Box sx={{ display: { xs: "none", md: "block" }, position: "sticky", top: 0, height: "100dvh" }}>
        <AuthBrandPanel />
      </Box>

      <Box
        component="main"
        sx={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: { md: "center" },
          px: { xs: 2, sm: 4, md: 6 },
          pt: { xs: 4, md: 10 },
          pb: { xs: 6, md: 10 },
        }}
      >
        <ThemeToggleButton
          sx={{ position: "absolute", top: { xs: 28, md: 24 }, right: { xs: 8, md: 24 }, color: "text.secondary" }}
        />

        {/* On md+ the panel carries the logo, so the form doesn't repeat it. */}
        <Box
          component={RouterLink}
          to="/"
          sx={{ display: { xs: "inline-flex", md: "none" }, mb: 4, textDecoration: "none", borderRadius: 1 }}
        >
          <Logo size={32} />
        </Box>

        <Box sx={{ width: "100%", maxWidth: 420 }}>
          <Typography variant="h4" component="h1">
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" sx={{ mt: 1, color: "text.secondary" }}>
              {subtitle}
            </Typography>
          )}
          <Box sx={{ mt: 4 }}>{children}</Box>
        </Box>
      </Box>
    </Box>
  );
}

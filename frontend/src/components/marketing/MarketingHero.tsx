import { Box, Button, Chip, Container, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Component, lazy, Suspense } from "react";
import type { ReactNode } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useStartDemo } from "../../hooks/useStartDemo";
import { ClayGlow, PreviewBackdrop } from "./HeroBackdrop";
import { useMarketingPalette } from "./marketingPalette";
import { VignetteFrame } from "./VignetteFrame";

// Loaded after the headline and buttons, which don't wait for it.
const HeroVignette = lazy(() => import("./HeroVignette").then((module) => ({ default: module.HeroVignette })));

const DEMO_LABEL = "Try the live demo";
const DEMO_LOADING_LABEL = "Setting up your sample family…";

interface MarketingHeroProps {
  signedIn: boolean;
  primaryCta: { label: string; to: string };
}

export function MarketingHero({ signedIn, primaryCta }: MarketingHeroProps) {
  const theme = useTheme();
  const palette = useMarketingPalette(theme.palette.mode);
  const { loading } = useAuth();
  const { start: startDemo, loading: demoLoading } = useStartDemo();

  const featureChips = [
    { label: "Tasks", color: palette.clay },
    { label: "Expenses", color: palette.sage },
    { label: "Documents", color: palette.dustyBlue },
    { label: "Calendar", color: palette.gold },
    { label: "Activity feed", color: palette.plum },
  ];

  // Hidden rather than left out, so the preview below doesn't move when
  // auth settles.
  const authVisibility = loading ? "hidden" : undefined;

  return (
    // Isolated so the backdrop's negative z-index puts it behind the text
    // but not behind the page's own background.
    <Box component="section" sx={{ position: "relative", isolation: "isolate" }}>
      <ClayGlow />
      <Container
        sx={{
          maxWidth: 1200,
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" },
          columnGap: { md: 6, lg: 8 },
          rowGap: 6,
          alignItems: "center",
          pt: { xs: 5, md: 8 },
          pb: { xs: 8, md: 12 },
        }}
      >
        <div>
          <Typography variant="h1" sx={{ fontSize: { xs: 40, sm: 56, md: 48, lg: 64 }, lineHeight: 1.05, textWrap: "balance" }}>
            The group chat isn't working.
          </Typography>
          <Typography sx={{ mt: 2.5, maxWidth: 480, fontSize: 18, color: "text.secondary" }}>
            For siblings sharing care for a parent, Caretree puts tasks, expenses, and documents in one
            shared place everyone can see, so it's never a mystery who's actually carrying what.
          </Typography>

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: 1.5,
              mt: 4,
              visibility: authVisibility,
              // Outlined buttons are 2px taller than contained ones, which
              // shows when the two are stacked.
              "& > *": { minHeight: 44 },
            }}
          >
            {/* Starting a demo replaces the session, so a signed-in
                visitor must never see that button. */}
            {signedIn ? (
              <Button component={RouterLink} to={primaryCta.to} variant="contained" size="large">
                {primaryCta.label}
              </Button>
            ) : (
              <>
                <Button
                  variant="contained"
                  size="large"
                  onClick={demoLoading ? undefined : startDemo}
                  // Not `disabled`, which would drop keyboard focus. The
                  // label stays in the text colour because it's worth
                  // reading, and the theme's disabled grey is too faint.
                  aria-disabled={demoLoading}
                  disableRipple={demoLoading}
                  sx={{
                    '&[aria-disabled="true"], &[aria-disabled="true"]:hover': {
                      bgcolor: "divider",
                      color: "text.primary",
                      cursor: "default",
                    },
                  }}
                >
                  {/* Both labels share one cell, so the button is always
                      as wide as the longer one. */}
                  <Box component="span" sx={{ display: "grid", "& > *": { gridArea: "1 / 1" } }}>
                    <Box component="span" sx={{ visibility: demoLoading ? "hidden" : undefined }}>
                      {DEMO_LABEL}
                    </Box>
                    <Box component="span" sx={{ visibility: demoLoading ? undefined : "hidden" }}>
                      {DEMO_LOADING_LABEL}
                    </Box>
                  </Box>
                </Button>
                <Button component={RouterLink} to={primaryCta.to} variant="outlined" size="large">
                  {primaryCta.label}
                </Button>
              </>
            )}
          </Box>
          {!signedIn && (
            <Typography variant="body2" sx={{ mt: 2, maxWidth: 440, color: "text.secondary", visibility: authVisibility }}>
              No signup for the demo. It drops you straight into a sample family already mid-caregiving.
            </Typography>
          )}

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 4 }}>
            {featureChips.map(({ label, color }) => (
              <Chip key={label} label={label} size="small" sx={{ bgcolor: color.bg, color: color.text, fontWeight: 500 }} />
            ))}
          </Box>
        </div>
        <Box sx={{ position: "relative" }}>
          <PreviewBackdrop />
          <PreviewBoundary>
            <Suspense fallback={<VignetteFrame />}>
              <HeroVignette />
            </Suspense>
          </PreviewBoundary>
        </Box>
      </Container>
    </Box>
  );
}

// If the preview fails to load or to render, its empty frame stays and the
// rest of the page is unaffected. A class, because React has no other way
// to catch this.
class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <VignetteFrame /> : this.props.children;
  }
}

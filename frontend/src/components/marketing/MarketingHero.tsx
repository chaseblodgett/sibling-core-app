import { Box, Button, Chip, Container, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { lazy, Suspense } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { afterFirstPaint } from "../../utils/afterFirstPaint";
import { DemoButton } from "./DemoButton";
import { ClayGlow, PreviewBackdrop } from "./HeroBackdrop";
import { useMarketingPalette } from "./marketingPalette";
import { PreviewBoundary } from "./PreviewBoundary";
import type { MarketingCta } from "./useMarketingCta";
import { VignetteFrame } from "./VignetteFrame";

// Not requested until the headline and buttons have painted, so it never
// competes with them. Its frame is already there, holding its space.
const HeroVignette = lazy(() =>
  afterFirstPaint()
    .then(() => import("./HeroVignette"))
    .then((module) => ({ default: module.HeroVignette })),
);

interface MarketingHeroProps {
  signedIn: boolean;
  primaryCta: MarketingCta;
}

export function MarketingHero({ signedIn, primaryCta }: MarketingHeroProps) {
  const theme = useTheme();
  const palette = useMarketingPalette(theme.palette.mode);
  const { loading } = useAuth();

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
            {/* No demo button for a signed-in visitor: a demo never
                replaces a session, so it would only open their account. */}
            {signedIn ? (
              <Button component={RouterLink} to={primaryCta.to} variant="contained" size="large">
                {primaryCta.label}
              </Button>
            ) : (
              <>
                <DemoButton />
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
          <PreviewBoundary fallback={<VignetteFrame />}>
            <Suspense fallback={<VignetteFrame />}>
              <HeroVignette />
            </Suspense>
          </PreviewBoundary>
        </Box>
      </Container>
    </Box>
  );
}

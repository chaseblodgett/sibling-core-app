import { Box, Button, Container, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import { tokenStorage } from "../api/tokenStorage";
import { DemoBreak } from "../components/marketing/DemoBreak";
import { EmergencyCardSpotlight } from "../components/marketing/EmergencyCardSpotlight";
import { FairnessSpotlight } from "../components/marketing/FairnessSpotlight";
import { HowItWorks } from "../components/marketing/HowItWorks";
import { MarketingHeader } from "../components/marketing/MarketingHeader";
import { MarketingHero } from "../components/marketing/MarketingHero";
import { useMarketingPalette } from "../components/marketing/marketingPalette";
import { ProductTour } from "../components/marketing/ProductTour";
import { SoundFamiliar } from "../components/marketing/SoundFamiliar";
import { useAuth } from "../context/AuthContext";
import { lightColors } from "../theme/colors";

export function MarketingPage() {
  const theme = useTheme();
  const palette = useMarketingPalette(theme.palette.mode);
  const { primary, primaryPressed } = palette;
  const { user } = useAuth();
  // A stored token counts even without a user: if the server can't be
  // reached, auth settles with no user but keeps the session, and the demo
  // button would only lead to it. An expired token is cleared before then.
  const signedIn = user !== null || tokenStorage.get() !== null;
  const primaryCta = signedIn ? { label: "Go to Dashboard", to: "/app" } : { label: "Sign up free", to: "/signup" };

  // The browser looks for the hash's section before React has rendered it,
  // so a direct load of /#features has to be scrolled here instead.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    // clip, not hidden: hidden makes this box a scroll container, and the
    // sticky header would stick to it instead of the viewport.
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh", overflowX: "clip" }}>
      <MarketingHeader signedIn={signedIn} primaryCta={primaryCta} />

      <main>
        <MarketingHero signedIn={signedIn} primaryCta={primaryCta} />

        <SoundFamiliar />

        <ProductTour />

        <DemoBreak signedIn={signedIn} />

        <FairnessSpotlight />

        <EmergencyCardSpotlight />

        <HowItWorks />

        {/* Why Caretree exists — a quieter, asymmetric pull-quote rather
            than another centered block, sitting directly before the final
            CTA as the page's closing thought before it asks for anything. */}
        <Box id="privacy" sx={{ bgcolor: "background.paper", py: { xs: 8, md: 10 }, borderTop: 1, borderColor: "divider" }}>
          <Container sx={{ maxWidth: 1200 }}>
            <Box sx={{ maxWidth: 680, pl: { xs: 2.5, md: 3.5 }, borderLeft: "3px solid", borderColor: "primary.main" }}>
              <Typography variant="h2" sx={{ fontSize: { xs: 26, md: 32 }, mb: 2 }}>
                Why Caretree exists
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ fontSize: 18 }}>
                Caring for a parent long-distance, or just long-term, usually turns into a patchwork of
                texts, spreadsheets, and whoever happens to remember last. Caretree isn't a hospital portal
                or a professional care-management tool — it's built for the family doing this themselves:
                one shared, plain place for the tasks, the money, and the paperwork, so coordinating doesn't
                default to whichever sibling is easiest to reach.
              </Typography>
            </Box>
          </Container>
        </Box>

        {/* The one loud gradient on the page — a two-tone pine
            diagonal with a soft highlight, instead of the flat brand-green
            band this section used to be. */}
        <Box
          id="faq"
          sx={{
            position: "relative",
            overflow: "hidden",
            py: { xs: 7, md: 9 },
            background: `linear-gradient(135deg, ${primary} 0%, ${primaryPressed} 70%)`,
          }}
        >
          <Box
            aria-hidden
            sx={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(circle at 25% 20%, rgba(255,255,255,0.16), transparent 55%)",
            }}
          />
          <Container sx={{ maxWidth: 1200, textAlign: "center", position: "relative" }}>
            <Typography variant="h2" sx={{ fontSize: { xs: 28, md: 36 }, color: "primary.contrastText", mb: 1.5 }}>
              Start coordinating today
            </Typography>
            <Typography variant="body1" sx={{ color: "primary.contrastText", opacity: 0.85, mb: 4 }}>
              Free to start. Invite your siblings whenever you're ready.
            </Typography>
            <Button
              component={RouterLink}
              to={primaryCta.to}
              variant="contained"
              size="large"
              // The button stays white in both themes, so its label keeps the
              // light theme's pine: dark's brighter one is only 3.3:1 on it.
              sx={{ bgcolor: "common.white", color: lightColors.primary, "&:hover": { bgcolor: "grey.100" } }}
            >
              {primaryCta.label}
            </Button>
          </Container>
        </Box>
      </main>

      <Box component="footer" sx={{ py: 4, borderTop: 1, borderColor: "divider" }}>
        <Container sx={{ maxWidth: 1200 }}>
          <Typography variant="body2" color="text.secondary">
            Caretree — built for siblings coordinating care for a parent.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}

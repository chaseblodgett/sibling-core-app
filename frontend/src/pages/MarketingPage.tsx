import { Box, Button, Container, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import { DemoBreak } from "../components/marketing/DemoBreak";
import { EmergencyCardSpotlight } from "../components/marketing/EmergencyCardSpotlight";
import { Faq } from "../components/marketing/Faq";
import { FairnessSpotlight } from "../components/marketing/FairnessSpotlight";
import { HowItWorks } from "../components/marketing/HowItWorks";
import { MarketingHero } from "../components/marketing/MarketingHero";
import { MarketingLayout } from "../components/marketing/MarketingLayout";
import { useMarketingPalette } from "../components/marketing/marketingPalette";
import { PrivacyTrust } from "../components/marketing/PrivacyTrust";
import { ProductTour } from "../components/marketing/ProductTour";
import { SoundFamiliar } from "../components/marketing/SoundFamiliar";
import { useMarketingCta } from "../components/marketing/useMarketingCta";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { lightColors } from "../theme/colors";

export function MarketingPage() {
  const theme = useTheme();
  const palette = useMarketingPalette(theme.palette.mode);
  const { primary, primaryPressed } = palette;
  const { signedIn, primaryCta } = useMarketingCta();

  // No title, so arriving here from another page resets the tab instead of
  // keeping that page's own.
  useDocumentTitle();

  // The browser looks for the hash's section before React has rendered it,
  // so a direct load of /#features has to be scrolled here instead.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <MarketingLayout>
      <MarketingHero signedIn={signedIn} primaryCta={primaryCta} />

      <SoundFamiliar />

      <ProductTour />

      <DemoBreak signedIn={signedIn} />

      <FairnessSpotlight />

      <EmergencyCardSpotlight />

      <HowItWorks />

      <PrivacyTrust />

      <Faq />

      {/* The one loud gradient on the page — a two-tone pine
          diagonal with a soft highlight, instead of the flat brand-green
          band this section used to be. */}
      <Box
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
    </MarketingLayout>
  );
}

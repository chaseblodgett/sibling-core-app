import { Box, Container } from "@mui/material";
import { lazy, Suspense } from "react";
import { HEADER_OFFSET } from "../components/marketing/MarketingHeader";
import { MarketingHero } from "../components/marketing/MarketingHero";
import { MarketingLayout } from "../components/marketing/MarketingLayout";
import { HOME_DESCRIPTION } from "../components/marketing/marketingMeta";
import { SoundFamiliarHeading } from "../components/marketing/SoundFamiliarHeading";
import { softwareApplicationJsonLd } from "../components/marketing/structuredData";
import { useMarketingCta } from "../components/marketing/useMarketingCta";
import { RouteErrorBoundary } from "../components/RouteErrorBoundary";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { afterFirstPaint } from "../utils/afterFirstPaint";

// Every section starts below the fold, so their code is requested once the
// hero has painted. Not on scroll: section links, Tab, and the browser's own
// find have to reach all of them. A direct load of /#features skips the
// wait, because there the section is what the visitor came for.
const MarketingSections = lazy(() =>
  (window.location.hash ? Promise.resolve() : afterFirstPaint())
    .then(() => import("../components/marketing/MarketingSections"))
    .then((module) => ({ default: module.MarketingSections })),
);

export function MarketingPage() {
  const { signedIn, primaryCta } = useMarketingCta();

  // No title, so arriving here from another page resets the tab to plain
  // "Caretree" instead of keeping that page's own. The description is the
  // hero subhead, the same as index.html's static one.
  useDocumentMeta({ description: HOME_DESCRIPTION });

  return (
    <MarketingLayout>
      <MarketingHero signedIn={signedIn} primaryCta={primaryCta} />

      <RouteErrorBoundary variant="content" title="The rest of this page didn't load.">
        <Suspense fallback={<SectionsPlaceholder />}>
          <MarketingSections signedIn={signedIn} primaryCta={primaryCta} />
        </Suspense>
      </RouteErrorBoundary>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: softwareApplicationJsonLd() }} />
    </MarketingLayout>
  );
}

// What SoundFamiliar takes: its scroll track, or its plain layout under
// reduced motion, where nothing sticks.
const STAGED_BAND_HEIGHT = `calc(190svh - ${HEADER_OFFSET} + 2px)`;
const PLAIN_BAND_HEIGHT = { xs: 957, sm: 863, md: 680, lg: 662 };

// The top of the first section's paper band (SoundFamiliar) is on screen
// under the hero on a desktop, so it's here from the first paint, and with
// it the section's heading under reduced motion, where that starts at the
// top of the band instead of centred on a stage. The heights are measured
// from the real sections (at 390, 768, 1024 and 1440px wide): on a reload at
// the bottom, the browser needs a page this tall to go back to where the
// visitor was, and the footer should already be where it ends up.
function SectionsPlaceholder() {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <Box aria-hidden>
      <Box
        sx={{
          height: reducedMotion ? PLAIN_BAND_HEIGHT : STAGED_BAND_HEIGHT,
          bgcolor: "background.paper",
          borderTop: 1,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        {reducedMotion && (
          <Container sx={{ maxWidth: 1200, pt: { xs: 8, md: 10 } }}>
            <SoundFamiliarHeading />
          </Container>
        )}
      </Box>
      <Box sx={{ height: { xs: 11041, sm: 8438, md: 8080, lg: 7329 } }} />
    </Box>
  );
}

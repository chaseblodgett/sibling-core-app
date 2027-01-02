import { Box, Container } from "@mui/material";
import { lazy, Suspense } from "react";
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

// The top of the first section's paper band (SoundFamiliar) is on screen
// under the hero on a desktop, so it's here from the first paint, and with
// it the section's heading under reduced motion, where that starts at the
// top of the band instead of centred on a stage. The height is a little over
// what the sections come to at each breakpoint: on a reload part way down,
// the browser needs a page that tall to go back to where the visitor was,
// and it keeps the footer out of sight.
function SectionsPlaceholder() {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <Box aria-hidden sx={{ height: { xs: 13200, sm: 11100, md: 10100 } }}>
      <Box sx={{ height: "150vh", bgcolor: "background.paper", borderTop: 1, borderBottom: 1, borderColor: "divider" }}>
        {reducedMotion && (
          <Container sx={{ maxWidth: 1200, pt: { xs: 8, md: 10 } }}>
            <SoundFamiliarHeading />
          </Container>
        )}
      </Box>
    </Box>
  );
}

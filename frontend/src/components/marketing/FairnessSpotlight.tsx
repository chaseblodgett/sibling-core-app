import { Box, Container, Typography } from "@mui/material";
import { lazy, useId } from "react";
import { LazyVisual } from "./LazyVisual";
import type { ReservedHeight } from "./VignetteFrame";

const ContributionChart = lazy(() =>
  import("./ContributionChart").then((module) => ({ default: module.ContributionChart })),
);

const CHART_HEIGHT: ReservedHeight = { height: { xs: 684, sm: 324, md: 348 } };

/** Who carries what: the two paragraphs, over a chart of the Marsh siblings' share. */
export function FairnessSpotlight() {
  const headingId = useId();

  return (
    <Box component="section" aria-labelledby={headingId} sx={{ py: { xs: 10, md: 16 } }}>
      <Container sx={{ maxWidth: 1200 }}>
        <Typography id={headingId} variant="h2" sx={{ fontSize: { xs: 28, md: 36 }, textWrap: "balance" }}>
          So no one sibling carries it all.
        </Typography>
        <Box
          sx={{
            display: "grid",
            // The second column starts where the chart's second measure does.
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" },
            columnGap: 8,
            rowGap: 2.5,
            maxWidth: { xs: 640, md: "none" },
            mt: { xs: 2.5, md: 3 },
            mb: { xs: 7, md: 10 },
            color: "text.secondary",
            textWrap: "pretty",
          }}
        >
          <Typography sx={{ fontSize: { xs: 16, lg: 18 } }}>
            The honest worry here is that tracking who's doing what turns caregiving into a competition.
            Caretree's version works the other way. Every sibling shows up on the list, including the one
            who hasn't done anything yet, ranked by tasks actually finished and money actually fronted.
            Nobody's singled out, and nobody's hidden either.
          </Typography>
          <Typography sx={{ fontSize: { xs: 16, lg: 18 } }}>
            It won't count everything that matters. The phone calls, the driving, the worrying that never
            becomes a task, those still live with whoever's carrying them, invisible as ever. But the parts
            that can be counted, who actually finished a task, who actually paid, stop being invisible too.
            That's usually enough to turn "I feel like I'm doing everything" into something you can bring up
            directly, instead of something you just carry quietly.
          </Typography>
        </Box>
        <LazyVisual component={ContributionChart} height={CHART_HEIGHT} placeholder={null} />
      </Container>
    </Box>
  );
}

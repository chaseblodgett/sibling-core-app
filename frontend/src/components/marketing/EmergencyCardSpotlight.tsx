import { Box, Container, Typography } from "@mui/material";
import { lazy, useId } from "react";
import { LazyVisual } from "./LazyVisual";
import { ScrollReveal } from "./ScrollReveal";
import type { ReservedHeight } from "./VignetteFrame";

const EmergencyCardVisual = lazy(() =>
  import("./EmergencyCardVisual").then((module) => ({ default: module.EmergencyCardVisual })),
);

// Measured from the rendered card at every width from 320 to 1500. The
// card, not the text, sets the row's height from md.
const VISUAL_HEIGHT: ReservedHeight = {
  height: { xs: 708, lg: 681 },
  "@media (max-width: 384.95px)": { height: 731 },
  "@media (max-width: 324.95px)": { height: 794 },
};

/** The emergency card on paper, with its heading and paragraph to the right of it from `md`. */
export function EmergencyCardSpotlight() {
  const headingId = useId();

  return (
    <Box component="section" aria-labelledby={headingId} sx={{ py: { xs: 8, md: 10 }, bgcolor: "background.paper", borderTop: 1, borderBottom: 1, borderColor: "divider" }}>
      <Container sx={{ maxWidth: 1200 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 1fr)" },
            columnGap: { md: 6 },
            alignItems: "start",
          }}
        >
          {/* First in the DOM for reading order, second on screen from md. */}
          <Box sx={{ gridColumn: { md: 2 }, gridRow: { md: 1 } }}>
            <Typography id={headingId} variant="h2" sx={{ fontSize: { xs: 28, md: 36 }, textWrap: "balance" }}>
              Hand it to the ER nurse.
            </Typography>
            <Typography sx={{ mt: 2.5, mb: { xs: 6, md: 0 }, fontSize: { xs: 16, lg: 18 }, color: "text.secondary", textWrap: "pretty" }}>
              Every parent in Caretree gets an emergency card: allergies, current medications, doctor and insurance
              info, who to call. The handful of facts that matter most if something goes wrong and your parent can't
              answer for themselves. It isn't a medical record. It's the short list you'd want someone else to have in
              that moment.
            </Typography>
          </Box>
          <Box sx={{ gridColumn: { md: 1 }, gridRow: { md: 1 } }}>
            <ScrollReveal>
              <LazyVisual component={EmergencyCardVisual} height={VISUAL_HEIGHT} placeholder={null} />
            </ScrollReveal>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

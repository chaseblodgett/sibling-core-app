import { Box, Button, Container, Typography } from "@mui/material";
import { useId } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { DemoButton } from "./DemoButton";
import { GardenHills } from "./GardenHills";
import type { MarketingCta } from "./useMarketingCta";

interface FinalCtaProps {
  signedIn: boolean;
  primaryCta: MarketingCta;
}

/**
 * The last invitation, and the page's only centred section. It ends on
 * `GardenHills`, whose front hill is the footer's own colour, so there's no
 * line under it.
 */
export function FinalCta({ signedIn, primaryCta }: FinalCtaProps) {
  const headingId = useId();
  const { loading } = useAuth();

  // Hidden rather than left out, so the hills don't move when auth settles.
  const authVisibility = loading ? "hidden" : undefined;

  return (
    <Box
      component="section"
      aria-labelledby={headingId}
      sx={{ bgcolor: "background.paper", borderTop: 1, borderColor: "divider", pt: { xs: 8, md: 10 } }}
    >
      <Container sx={{ maxWidth: 1200, textAlign: "center" }}>
        <Typography id={headingId} variant="h2" sx={{ fontSize: { xs: 40, md: 64 }, lineHeight: 1.1, textWrap: "balance" }}>
          Your siblings are one code away.
        </Typography>
        <Typography sx={{ mt: 2.5, mx: "auto", maxWidth: 480, fontSize: 18, color: "text.secondary", textWrap: "pretty" }}>
          Create your family's space, and invite whichever sibling is already keeping track in their head.
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "center",
            gap: 1.5,
            mt: 4,
            visibility: authVisibility,
            // Outlined buttons are 2px taller than contained ones, which
            // shows when the two are stacked.
            "& > *": { minHeight: 44 },
          }}
        >
          {/* No demo button for a signed-in visitor, as in the hero. */}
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
          <Typography variant="body2" sx={{ mt: 2, color: "text.secondary", textWrap: "balance", visibility: authVisibility }}>
            Two minutes to set up. Your siblings can join as soon as you share the code.
          </Typography>
        )}
      </Container>
      <GardenHills />
    </Box>
  );
}

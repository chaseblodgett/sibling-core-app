import { Box, Container, Stack, Typography } from "@mui/material";
import { useId } from "react";
import { DemoButton } from "./DemoButton";

interface DemoBreakProps {
  /** The demo is never offered to someone already in a real session. */
  signedIn: boolean;
}

/**
 * A second, quieter invitation to try the demo, right after the product
 * tour. A paper band between hairlines like the page's other paper
 * sections, but noticeably more compact — this is a pause between two
 * bigger sections, not a stage of its own, and stays clearly quieter than
 * the pine CTA band at the bottom of the page: no fill, no gradient, no
 * illustration, just the same two demo buttons' own shared component.
 */
export function DemoBreak({ signedIn }: DemoBreakProps) {
  const headingId = useId();

  if (signedIn) return null;

  return (
    <Box
      component="section"
      aria-labelledby={headingId}
      sx={{ bgcolor: "background.paper", borderTop: 1, borderBottom: 1, borderColor: "divider", py: { xs: 5, md: 6 } }}
    >
      <Container sx={{ maxWidth: 1200 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={{ xs: 3, md: 5 }}
          sx={{ alignItems: { xs: "stretch", md: "center" }, justifyContent: "space-between" }}
        >
          <Box sx={{ maxWidth: 640 }}>
            <Typography id={headingId} variant="h2" sx={{ fontSize: { xs: 28, md: 36 }, textWrap: "balance" }}>
              See it with a family already using it
            </Typography>
            <Typography sx={{ mt: 1.5, color: "text.secondary", textWrap: "pretty" }}>
              The live demo drops you into a sample family mid-caregiving: tasks already assigned, an
              expense already split, a parent's emergency card already filled in. Look around, click
              things. Changes reset in 24 hours and never touch a real family's data.
            </Typography>
          </Box>
          <Box sx={{ flexShrink: 0 }}>
            <DemoButton />
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}

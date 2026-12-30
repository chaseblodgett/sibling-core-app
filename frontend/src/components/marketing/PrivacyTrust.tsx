import { Box, Container, Typography } from "@mui/material";
import { useId } from "react";

interface Claim {
  title: string;
  body: string;
}

const CLAIMS: Claim[] = [
  {
    title: "Private by default.",
    body: "Documents live in private storage. There are no public links, every download is checked and served through Caretree's own server first.",
  },
  {
    title: "Access follows family membership.",
    body: "Only people who've joined your family can see what's in it. Joining takes your invite code and nothing else, so share it the way you'd share a house key.",
  },
  {
    title: "A read-only option.",
    body: "Add someone as a viewer, a spouse, an out-of-the-loop sibling, and they can see everything without being able to change anything.",
  },
  {
    title: "Your data is yours.",
    body: "Export your tasks and expenses as a CSV whenever you want. No ads, and nothing about your family is ever sold.",
  },
];

/**
 * Four claims in an open 2x2 grid, divided only by a hairline cross — no
 * cards, no icons, so the claims read as plain fact instead of a feature
 * pitch. The cross is named by selector on the `ul` (top row, left
 * column), each side its own `*Width` longhand rather than the
 * `borderTop`/`borderRight`/`borderBottom` shorthand: a responsive
 * shorthand resets the divider colour this section sets once, up top.
 */
export function PrivacyTrust() {
  const headingId = useId();

  return (
    <Box
      component="section"
      id="privacy"
      aria-labelledby={headingId}
      sx={{ bgcolor: "background.paper", borderTop: 1, borderBottom: 1, borderColor: "divider", py: { xs: 8, md: 10 } }}
    >
      <Container sx={{ maxWidth: 1200 }}>
        <Typography id={headingId} variant="h2" sx={{ fontSize: { xs: 28, md: 36 }, textWrap: "balance", mb: { xs: 5, md: 6 } }}>
          Your family's information, handled like it matters
        </Typography>
        <Box
          component="ul"
          // Safari drops the list role along with the markers.
          role="list"
          sx={{
            listStyle: "none",
            m: 0,
            p: 0,
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" },
            "& > li": {
              borderColor: "divider",
              borderStyle: "solid",
              borderWidth: 0,
            },
            // Below md: a hairline between claims, none above the first or
            // below the last.
            "& > li:not(:first-of-type)": {
              borderTopWidth: { xs: 1, md: 0 },
              pt: { xs: 5, md: 0 },
            },
            "& > li:not(:last-of-type)": {
              pb: { xs: 5, md: 0 },
            },
            // From md: the cross — a line under the top row, another right
            // of the left column, met by stretching every cell to its
            // row's own height.
            "& > li:nth-of-type(-n+2)": {
              borderBottomWidth: { md: 1 },
              pb: { md: 6 },
            },
            "& > li:nth-of-type(n+3)": {
              pt: { md: 6 },
            },
            "& > li:nth-of-type(odd)": {
              borderRightWidth: { md: 1 },
              pr: { md: 4 },
            },
            "& > li:nth-of-type(even)": {
              pl: { md: 4 },
            },
          }}
        >
          {CLAIMS.map((claim) => (
            <Box component="li" key={claim.title}>
              <Typography variant="h3" component="h3" sx={{ fontSize: 19 }}>
                {claim.title}
              </Typography>
              {/* `balance` keeps a short claim's lines even with no stray
                  last word; `44ch` backstops browsers without it. */}
              <Typography sx={{ mt: 1, color: "text.secondary", textWrap: "balance", maxWidth: "44ch" }}>
                {claim.body}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}

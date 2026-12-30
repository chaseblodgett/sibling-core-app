import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import {
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import { tokenStorage } from "../api/tokenStorage";
import { MarketingHeader } from "../components/marketing/MarketingHeader";
import { MarketingHero } from "../components/marketing/MarketingHero";
import { useMarketingPalette } from "../components/marketing/marketingPalette";
import type { MarketingPalette } from "../components/marketing/marketingPalette";
import { SoundFamiliar } from "../components/marketing/SoundFamiliar";
import { useAuth } from "../context/AuthContext";
import { ActivityIcon, CalendarIcon, DocumentIcon, ExpenseIcon, TaskIcon } from "../theme/icons";
import { cardRadius } from "../theme/theme";

function moments(palette: MarketingPalette) {
  return [
    {
      icon: <TaskIcon fontSize="small" />,
      color: palette.clay,
      quote: "“Who's taking Dad to his 2 o'clock?”",
      body: "Tasks get assigned, not just asked about in a thread nobody scrolls back through. Everyone can see what's open, what's done, and whose turn it is.",
      featured: true,
    },
    {
      icon: <ExpenseIcon fontSize="small" />,
      color: palette.sage,
      quote: "“I covered the copay — did you see my message?”",
      body: "Log an expense once and Caretree splits it, tracks who's settled up, and keeps the receipt attached.",
    },
    {
      icon: <DocumentIcon fontSize="small" />,
      color: palette.dustyBlue,
      quote: "“Does anyone know where the insurance card is?”",
      body: "Upload it once. Every sibling can find it later, without digging through old texts.",
    },
    {
      icon: <ActivityIcon fontSize="small" />,
      color: palette.plum,
      quote: "“What happened while I was at work?”",
      body: "A simple feed of what's been done, and by whom, so catching up doesn't mean re-asking the whole family.",
    },
  ];
}

// Small overlapping initials-circles standing in for "the siblings" in
// "How it works", Step 2.
function SiblingStack() {
  const theme = useTheme();
  const palette = useMarketingPalette(theme.palette.mode);
  const people = [
    { initial: "S", color: palette.sage },
    { initial: "J", color: palette.clay },
    { initial: "M", color: palette.dustyBlue },
  ];
  return (
    <Stack direction="row" sx={{ "& > *": { ml: -1.25 }, "& > *:first-of-type": { ml: 0 } }}>
      {people.map((p) => (
        <Box
          key={p.initial}
          sx={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            bgcolor: p.color.bg,
            border: "2px solid",
            borderColor: "background.default",
            color: p.color.text,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {p.initial}
        </Box>
      ))}
    </Stack>
  );
}

export function MarketingPage() {
  const theme = useTheme();
  const palette = useMarketingPalette(theme.palette.mode);
  const { clay, gold, primary, primaryPressed } = palette;
  const MOMENTS = moments(palette);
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

      <MarketingHero signedIn={signedIn} primaryCta={primaryCta} />

      <SoundFamiliar />

      {/* Scenarios — an asymmetric pairing instead of four identical
          tiles: one larger card carries a small embedded mockup, the
          other three stay quieter and text-only beside it.
          The features, privacy and faq ids below are placeholders until
          Phases 5c/5d build the sections those header links name. */}
      <Box id="features" sx={{ bgcolor: "background.paper", py: { xs: 8, md: 10 }, borderTop: 1, borderBottom: 1, borderColor: "divider" }}>
        <Container sx={{ maxWidth: 1200 }}>
          <Typography variant="h2" sx={{ fontSize: { xs: 28, md: 36 }, mb: 1 }}>
            The questions every caregiving family asks
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 5, maxWidth: 560 }}>
            Caretree answers them before anyone has to ask.
          </Typography>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper
                sx={{
                  bgcolor: MOMENTS[0].color.bg,
                  borderRadius: `${cardRadius}px`,
                  p: 3.5,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box sx={{ color: MOMENTS[0].color.text, mb: 1.5 }}>{MOMENTS[0].icon}</Box>
                <Typography variant="h6" component="p" sx={{ color: MOMENTS[0].color.text, mb: 1.5, fontWeight: 500 }}>
                  {MOMENTS[0].quote}
                </Typography>
                <Typography variant="body2" sx={{ color: MOMENTS[0].color.text, opacity: 0.85, mb: 3 }}>
                  {MOMENTS[0].body}
                </Typography>
                <Box sx={{ mt: "auto" }}>
                  <Paper
                    sx={{
                      bgcolor: "background.default",
                      borderRadius: `${cardRadius / 2}px`,
                      overflow: "hidden",
                    }}
                  >
                    <Stack divider={<Box sx={{ borderBottom: 1, borderColor: "divider" }} />}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center", px: 2, py: 1.25 }}>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="body2">Call endocrinologist</Typography>
                        </Box>
                        <Chip label="Mon" size="small" variant="outlined" />
                      </Stack>
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center", px: 2, py: 1.25 }}>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="body2">Refill prescriptions</Typography>
                        </Box>
                        <Chip label="Sam" size="small" variant="outlined" />
                      </Stack>
                    </Stack>
                  </Paper>
                </Box>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack spacing={3} sx={{ height: "100%" }}>
                {MOMENTS.slice(1).map((moment) => (
                  <Paper
                    key={moment.quote}
                    sx={{
                      bgcolor: moment.color.bg,
                      borderRadius: `${cardRadius}px`,
                      p: 3,
                      flex: 1,
                    }}
                  >
                    <Stack direction="row" spacing={1.5}>
                      <Box sx={{ color: moment.color.text, mt: 0.25 }}>{moment.icon}</Box>
                      <Box>
                        <Typography variant="body1" component="p" sx={{ color: moment.color.text, mb: 0.5, fontWeight: 500 }}>
                          {moment.quote}
                        </Typography>
                        <Typography variant="body2" sx={{ color: moment.color.text, opacity: 0.85 }}>
                          {moment.body}
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Getting started — a genuine sequence, so numbering earns its
          keep here. Inter rather than Fraunces for this one heading:
          this section is instructional, not editorial, and the
          typeface shift marks that difference instead of every section
          opening with the same serif display line. */}
      <Container id="how-it-works" sx={{ maxWidth: 1200, py: { xs: 8, md: 10 } }}>
        <Typography variant="h3" sx={{ mb: { xs: 5, md: 7 }, textAlign: "center" }}>
          Getting started takes minutes
        </Typography>
        {/* The connector between circles is a flex-grow sibling inside
            each Grid item's own row, not an absolutely-positioned line
            guessing the container's percentages — that guess broke down
            against the Grid's real gutters and overshot past the last
            circle. This way each segment's width comes directly from its
            own column, so it can't misalign no matter the breakpoint. */}
        <Box>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Stack spacing={1.5}>
                <Stack direction="row" sx={{ alignItems: "center" }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      flexShrink: 0,
                      borderRadius: "50%",
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 600,
                    }}
                  >
                    1
                  </Box>
                  <Box
                    aria-hidden
                    sx={{
                      display: { xs: "none", sm: "block" },
                      flexGrow: 1,
                      height: 2,
                      ml: 1.5,
                      background: `linear-gradient(90deg, ${primary}99, ${primary}33)`,
                    }}
                  />
                </Stack>
                <Typography variant="h6" component="h4">
                  Create your family
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Start a family in Caretree and you'll get a short invite code to share.
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 1.5, py: 1, mt: 1 }}
                >
                  <Typography variant="body2">38APY4NB</Typography>
                  <ContentCopyIcon fontSize="small" sx={{ color: "text.secondary" }} />
                </Paper>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Stack spacing={1.5}>
                <Stack direction="row" sx={{ alignItems: "center" }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      flexShrink: 0,
                      borderRadius: "50%",
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 600,
                    }}
                  >
                    2
                  </Box>
                  <Box
                    aria-hidden
                    sx={{
                      display: { xs: "none", sm: "block" },
                      flexGrow: 1,
                      height: 2,
                      ml: 1.5,
                      background: `linear-gradient(90deg, ${primary}99, ${primary}33)`,
                    }}
                  />
                </Stack>
                <Typography variant="h6" component="h4">
                  Invite your siblings
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Everyone joins with the code in seconds — no new account setup to walk anyone through.
                </Typography>
                <Box sx={{ mt: 1 }}>
                  <SiblingStack />
                </Box>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Stack spacing={1.5}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    flexShrink: 0,
                    borderRadius: "50%",
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 600,
                  }}
                >
                  3
                </Box>
                <Typography variant="h6" component="h4">
                  Coordinate for real
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Tasks, expenses, and documents live in one shared place instead of three group chats.
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                  <Chip icon={<TaskIcon fontSize="small" />} label="Open" size="small" sx={{ bgcolor: clay.bg, color: clay.text }} />
                  <Chip icon={<CalendarIcon fontSize="small" />} label="Oct 24" size="small" sx={{ bgcolor: gold.bg, color: gold.text }} />
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </Box>
      </Container>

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
            sx={{ bgcolor: "common.white", color: "primary.main", "&:hover": { bgcolor: "grey.100" } }}
          >
            {primaryCta.label}
          </Button>
        </Container>
      </Box>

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

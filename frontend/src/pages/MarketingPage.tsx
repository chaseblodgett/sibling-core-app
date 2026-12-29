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
import { MarketingHeader } from "../components/marketing/MarketingHeader";
import { useAuth } from "../context/AuthContext";
import { useStartDemo } from "../hooks/useStartDemo";
import { elevationShadow } from "../theme/elevation";
import { ActivityIcon, CalendarIcon, DocumentIcon, ExpenseIcon, TaskIcon } from "../theme/icons";
import { cardRadius } from "../theme/theme";

// Straight from utils/familyColor.ts's DARK_PALETTE/LIGHT_PALETTE
// (DESIGN.md's card-tint-* "garden" tokens) — the marketing page
// borrows the app's own family-color language for its scenario cards
// and widget mockups, rather than inventing a separate marketing
// palette. Each hue keeps the same feature association it already has
// in moments() below, so a color means the same thing everywhere on the
// page. Re-declared locally (not imported from familyColor.ts) because
// this page's hue-to-feature mapping is fixed rather than assigned by
// family position. A function of mode rather than a module-level
// constant, now that the page renders in both themes.
function useMarketingPalette(mode: "light" | "dark") {
  if (mode === "dark") {
    return {
      clay: { bg: "#3a271d", border: "#d98a5f", text: "#f0d2bf" },
      sage: { bg: "#26332a", border: "#6fae7c", text: "#cfe4d2" },
      dustyBlue: { bg: "#22303a", border: "#6fa8c9", text: "#cfe3ee" },
      gold: { bg: "#39301a", border: "#d9ab52", text: "#f0ddb0" },
      plum: { bg: "#2f2433", border: "#a97fc0", text: "#e6d4ee" },
      primary: "#4f9c73",
      primaryPressed: "#3f8660",
    };
  }
  return {
    clay: { bg: "#f6e3d6", border: "#c1713f", text: "#6b3012" },
    sage: { bg: "#e7f0e9", border: "#4f9c6c", text: "#1f4a30" },
    dustyBlue: { bg: "#e2eef5", border: "#4a86a8", text: "#1d425a" },
    gold: { bg: "#f5ecd2", border: "#b98b2e", text: "#5c430f" },
    plum: { bg: "#eee3f2", border: "#8a5aa8", text: "#432a54" },
    primary: "#2f7a52",
    primaryPressed: "#255f40",
  };
}

type MarketingPalette = ReturnType<typeof useMarketingPalette>;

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

function featureChips(palette: MarketingPalette) {
  return [
    { label: "Tasks", color: palette.clay },
    { label: "Expenses", color: palette.sage },
    { label: "Documents", color: palette.dustyBlue },
    { label: "Calendar", color: palette.gold },
    { label: "Activity feed", color: palette.plum },
  ];
}

// A single orchestrated reveal on the hero only — not scattered
// fade-ins on every section — and only for viewers who haven't asked
// for reduced motion.
const heroReveal = {
  "@media (prefers-reduced-motion: no-preference)": {
    opacity: 0,
    animation: "caretree-hero-in 560ms ease-out 80ms forwards",
  },
  "@keyframes caretree-hero-in": {
    from: { opacity: 0, transform: "translateY(10px)" },
    to: { opacity: 1, transform: "translateY(0)" },
  },
};

// Small overlapping initials-circles standing in for "the siblings" —
// used in the hero collage and again in Step 2, so the same visual
// shorthand for "a family, together" recurs rather than being invented
// once and dropped.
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
  const { clay, sage, gold, primary, primaryPressed } = palette;
  const MOMENTS = moments(palette);
  const FEATURE_CHIPS = featureChips(palette);
  const { user } = useAuth();
  const primaryCta = user ? { label: "Go to Dashboard", to: "/app" } : { label: "Sign up free", to: "/signup" };
  const { start: startDemo, loading: demoLoading } = useStartDemo();

  // The browser looks for the hash's section before React has rendered it,
  // so a direct load of /#features has to be scrolled here instead.
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    // clip, not hidden: hidden makes this box a scroll container, and the
    // sticky header would stick to it instead of the viewport.
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh", overflowX: "clip" }}>
      <MarketingHeader primaryCta={primaryCta} />

      {/* Hero — the one place on the page that gets a loud gradient: a
          soft pine glow seated behind the floating widget collage, fading
          into the canvas rather than washing the whole section. */}
      <Box sx={{ position: "relative" }}>
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            top: -120,
            right: { xs: -200, md: -40 },
            width: 560,
            height: 560,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${primary}33 0%, ${primary}00 70%)`,
            pointerEvents: "none",
          }}
        />
        <Container sx={{ maxWidth: 1200, pt: { xs: 6, md: 10 }, pb: { xs: 10, md: 14 }, position: "relative" }}>
          <Grid container spacing={6} sx={{ alignItems: "center", ...heroReveal }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="h1" sx={{ fontSize: { xs: 36, sm: 44, md: 48 }, lineHeight: 1.1, mb: 2.5 }}>
                The group chat isn't working.
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 440, fontSize: 18 }}>
                Caretree gives siblings one shared place to track tasks, split expenses, and keep
                documents — for taking care of a parent together, without the guesswork over who's
                doing what.
              </Typography>
              <Stack direction="row" spacing={2} sx={{ mb: 4, flexWrap: "wrap", rowGap: 1.5 }}>
                <Button component={RouterLink} to={primaryCta.to} variant="contained" size="large">
                  {primaryCta.label}
                </Button>
                {!user && (
                  <Button component={RouterLink} to="/login" variant="outlined" size="large">
                    Log in
                  </Button>
                )}
                {!user && (
                  <Button variant="text" size="large" onClick={startDemo} disabled={demoLoading}>
                    {demoLoading ? "Setting up your sample family…" : "Try the live demo"}
                  </Button>
                )}
              </Stack>
              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                {FEATURE_CHIPS.map((f) => (
                  <Chip
                    key={f.label}
                    label={f.label}
                    size="small"
                    sx={{ bgcolor: f.color.bg, color: f.color.text, fontWeight: 500 }}
                  />
                ))}
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ position: "relative", maxWidth: 440, mx: "auto" }}>
                <Paper
                  sx={{
                    borderRadius: `${cardRadius}px`,
                    overflow: "hidden",
                    border: "1px solid",
                    borderColor: "divider",
                    boxShadow: elevationShadow(theme.palette.mode, 2),
                    position: "relative",
                    zIndex: 1,
                  }}
                >
                  <Box sx={{ bgcolor: sage.bg, px: 2.5, py: 1.5 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: sage.text }}>
                      The Garcias
                    </Typography>
                  </Box>
                  <Stack divider={<Box sx={{ borderBottom: 1, borderColor: "divider" }} />}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", px: 2.5, py: 1.75 }}>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="body2">Pick up prescription</Typography>
                      </Box>
                      <Chip label="Oct 24" size="small" color="error" variant="outlined" />
                    </Stack>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", px: 2.5, py: 1.75 }}>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="body2" sx={{ textDecoration: "line-through", color: "text.disabled" }}>
                          Call about insurance
                        </Typography>
                      </Box>
                      <Chip label="Done" size="small" color="success" variant="outlined" />
                    </Stack>
                  </Stack>
                </Paper>

                {/* Floating collage pieces — an expense split and the
                    sibling stack, each a real UI shape from elsewhere in
                    the app, held fully clear of the main card's edges —
                    below and to the side — so they read as scattered
                    notes rather than covering its content. */}
                <Paper
                  sx={{
                    display: { xs: "none", sm: "block" },
                    position: "absolute",
                    left: -36,
                    bottom: -76,
                    width: 190,
                    p: 1.75,
                    borderRadius: `${cardRadius}px`,
                    border: "1px solid",
                    borderColor: "divider",
                    boxShadow: elevationShadow(theme.palette.mode, 2),
                    transform: "rotate(-4deg)",
                    zIndex: 2,
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Pharmacy copay
                  </Typography>
                  <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between" }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      $45.00
                    </Typography>
                    <Chip label="split 3 ways" size="small" variant="outlined" />
                  </Stack>
                </Paper>

                <Paper
                  sx={{
                    display: { xs: "none", sm: "flex" },
                    alignItems: "center",
                    gap: 1,
                    position: "absolute",
                    right: -16,
                    top: -22,
                    px: 1.5,
                    py: 1,
                    borderRadius: `${cardRadius}px`,
                    border: "1px solid",
                    borderColor: "divider",
                    boxShadow: elevationShadow(theme.palette.mode, 2),
                    transform: "rotate(3deg)",
                    zIndex: 2,
                  }}
                >
                  <SiblingStack />
                  <Typography variant="caption" color="text.secondary">
                    3 siblings
                  </Typography>
                </Paper>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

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

      {/* The one other loud gradient on the page — a two-tone pine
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

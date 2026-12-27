import { Box, Container, Divider, Paper, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { motion } from "framer-motion";
import { useState } from "react";
import { Logo } from "../components/Logo";
import { SkeletonDocumentCard } from "../components/SkeletonDocumentCard";
import { SkeletonFamilyBlock } from "../components/SkeletonFamilyBlock";
import { SkeletonStatTile } from "../components/SkeletonStatTile";
import { SkeletonTaskRow } from "../components/SkeletonTaskRow";
import { ThemeToggleButton } from "../components/ThemeToggleButton";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import {
  ActivityIcon,
  CalendarIcon,
  DocumentIcon,
  ExpenseIcon,
  FamilyIcon,
  ParentIcon,
  TaskIcon,
} from "../theme/icons";
import { darkColors, lightColors } from "../theme/colors";
import type { ThemeColors } from "../theme/colors";
import { elevationShadow, glassSurfaceSx, interactiveCardSx } from "../theme/elevation";
import { fadeRise, listItem, scaleIn, staggerChildren, withReducedMotion } from "../theme/motion";
import { tabularNums } from "../theme/theme";
import { familyColorMap } from "../utils/familyColor";
import type { Family } from "../types";

const SAMPLE_COPY = "Know who's doing what for Mom this week.";

// Six placeholder families — familyColorMap only reads `.id`, so this is
// the simplest way to enumerate its 6-hue palette for the current mode
// without exporting the private palette arrays from familyColor.ts.
const SAMPLE_FAMILIES: Family[] = Array.from({ length: 6 }, (_, i) => ({
  id: String(i),
  name: `Family ${i}`,
  invite_code: "",
  created_by: "",
  created_at: "",
  updated_at: "",
}));

const TYPOGRAPHY_VARIANTS = ["h1", "h2", "h3", "h4", "h5", "h6", "body1", "body2", "caption", "button"] as const;

function SectionHeading({ children }: { children: string }) {
  return (
    <Typography variant="h3" sx={{ mb: 2 }}>
      {children}
    </Typography>
  );
}

function ColorSwatch({ name, hex }: { name: string; hex: string }) {
  return (
    <Stack spacing={0.5} sx={{ width: 140 }}>
      <Box sx={{ height: 48, borderRadius: 1, bgcolor: hex, border: "1px solid", borderColor: "divider" }} />
      <Typography variant="caption" sx={{ fontWeight: 600 }}>
        {name}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={tabularNums}>
        {hex}
      </Typography>
    </Stack>
  );
}

export function StyleguidePage() {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const reduced = usePrefersReducedMotion();
  const [replayKey, setReplayKey] = useState(0);

  const colors: ThemeColors = mode === "dark" ? darkColors : lightColors;
  const gardenPalette = familyColorMap(SAMPLE_FAMILIES, mode);

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 3,
          py: 2,
          bgcolor: "background.paper",
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          <Logo size={24} />
          <Typography variant="h6" component="h1">
            Styleguide
          </Typography>
        </Stack>
        <ThemeToggleButton />
      </Box>

      <Container sx={{ maxWidth: 1100, py: 5 }}>
        <Stack spacing={6}>
          <Box>
            <SectionHeading>Colors</SectionHeading>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Current mode: {mode}
            </Typography>
            <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap", gap: 2, mb: 3 }}>
              {(Object.entries(colors) as [string, string][]).map(([name, hex]) => (
                <ColorSwatch key={name} name={name} hex={hex} />
              ))}
            </Stack>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Garden palette ({mode})
            </Typography>
            <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap", gap: 2 }}>
              {SAMPLE_FAMILIES.map((f) => {
                const color = gardenPalette.get(f.id)!;
                return <ColorSwatch key={f.id} name={color.border} hex={color.bg} />;
              })}
            </Stack>
          </Box>

          <Box>
            <SectionHeading>Typography</SectionHeading>
            <Stack spacing={2}>
              {TYPOGRAPHY_VARIANTS.map((variant) => (
                <Typography key={variant} variant={variant} component="p">
                  {SAMPLE_COPY} ({variant})
                </Typography>
              ))}
              <Divider />
              <Stack direction="row" spacing={4}>
                <Typography variant="h5" sx={tabularNums}>
                  $1,284.50
                </Typography>
                <Typography variant="h5" sx={tabularNums}>
                  Dec 27, 2026
                </Typography>
              </Stack>
            </Stack>
          </Box>

          <Box>
            <SectionHeading>Elevation &amp; surfaces</SectionHeading>
            <Stack direction="row" spacing={3} sx={{ flexWrap: "wrap", gap: 3 }}>
              <Paper sx={{ p: 3, width: 180, boxShadow: "none" }}>
                <Typography variant="body2">Flat</Typography>
              </Paper>
              <Paper sx={{ p: 3, width: 180, boxShadow: elevationShadow(mode, 1) }}>
                <Typography variant="body2">Tier 1 (card)</Typography>
              </Paper>
              <Paper sx={{ p: 3, width: 180, boxShadow: elevationShadow(mode, 2) }}>
                <Typography variant="body2">Tier 2 (floated)</Typography>
              </Paper>
              <Paper sx={{ ...interactiveCardSx(mode), p: 3, width: 180, cursor: "pointer" }}>
                <Typography variant="body2">Hover / press me</Typography>
              </Paper>
            </Stack>
            <Box sx={{ position: "relative", mt: 3, height: 140, borderRadius: 2, overflow: "hidden" }}>
              <Stack direction="row" sx={{ position: "absolute", inset: 0 }}>
                {[...gardenPalette.values()].map((color, i) => (
                  <Box key={i} sx={{ flex: 1, bgcolor: color.border }} />
                ))}
              </Stack>
              <Box
                sx={{
                  ...glassSurfaceSx(mode),
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Glass surface
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box>
            <SectionHeading>Motion</SectionHeading>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              usePrefersReducedMotion() is currently <strong>{String(reduced)}</strong>.
            </Typography>
            <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap", gap: 2, mb: 3 }}>
              <button type="button" onClick={() => setReplayKey((k) => k + 1)}>
                Replay
              </button>
            </Stack>
            <Stack direction="row" spacing={3} sx={{ flexWrap: "wrap", gap: 3 }}>
              <motion.div
                key={`fade-${replayKey}`}
                variants={withReducedMotion(fadeRise, reduced)}
                initial="hidden"
                animate="visible"
              >
                <Paper sx={{ p: 2, width: 140 }}>
                  <Typography variant="caption">fadeRise</Typography>
                </Paper>
              </motion.div>
              <motion.div
                key={`scale-${replayKey}`}
                variants={withReducedMotion(scaleIn, reduced)}
                initial="hidden"
                animate="visible"
              >
                <Paper sx={{ p: 2, width: 140 }}>
                  <Typography variant="caption">scaleIn</Typography>
                </Paper>
              </motion.div>
              <motion.div
                key={`stagger-${replayKey}`}
                variants={withReducedMotion(staggerChildren, reduced)}
                initial="hidden"
                animate="visible"
              >
                <Stack spacing={1}>
                  {[0, 1, 2].map((i) => (
                    <motion.div key={i} variants={withReducedMotion(listItem, reduced)}>
                      <Paper sx={{ p: 1.5, width: 140 }}>
                        <Typography variant="caption">listItem {i + 1}</Typography>
                      </Paper>
                    </motion.div>
                  ))}
                </Stack>
              </motion.div>
            </Stack>
          </Box>

          <Box>
            <SectionHeading>Skeletons</SectionHeading>
            <Stack spacing={2}>
              <Paper>
                <SkeletonTaskRow />
              </Paper>
              <Paper sx={{ p: 2, width: 220 }}>
                <SkeletonStatTile />
              </Paper>
              <SkeletonFamilyBlock />
              <Paper>
                <SkeletonDocumentCard />
              </Paper>
            </Stack>
          </Box>

          <Box>
            <SectionHeading>Icons</SectionHeading>
            <Stack direction="row" spacing={4} sx={{ flexWrap: "wrap", gap: 4 }}>
              {[
                { Icon: TaskIcon, label: "Tasks" },
                { Icon: ExpenseIcon, label: "Expenses" },
                { Icon: DocumentIcon, label: "Documents" },
                { Icon: ParentIcon, label: "Parents" },
                { Icon: CalendarIcon, label: "Calendar" },
                { Icon: FamilyIcon, label: "Family" },
                { Icon: ActivityIcon, label: "Activity" },
              ].map(({ Icon, label }) => (
                <Stack key={label} spacing={0.5} sx={{ alignItems: "center" }}>
                  <Icon />
                  <Typography variant="caption">{label}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}

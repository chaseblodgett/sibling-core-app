import { Box, Paper, Skeleton, Stack } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type { Breakpoint } from "@mui/material/styles";
import type { ReactNode } from "react";
import { elevationShadow } from "../../theme/elevation";
import { cardRadius } from "../../theme/theme";
import { Logo } from "../Logo";
import { pxTypeSx } from "./pxType";

// The smallest phones, where the rows need every pixel to fit.
export const smallPhone = "@media (max-width: 359.95px)";
// Where the hero's longer task titles wrap onto a third line.
export const narrowPhone = "@media (max-width: 389.95px)";
// Where a tour visual's two parts fit beside each other instead of stacked.
export const sideBySide = "@media (min-width: 680px) and (max-width: 899.95px), (min-width: 1200px)";

/**
 * Height for `sx`, by breakpoint, with media queries for the widths in
 * between. Only heights, so that it can be spread into an `sx` object.
 */
export interface ReservedHeight {
  height: number | string | Partial<Record<Breakpoint, number | string>>;
  [mediaQuery: `@media ${string}`]: { height: number | string };
}

// The hero's own responsive height — `VignetteFrameProps.height`'s
// default. Taller where the window is narrow and text wraps; md is split
// because most of its text fits on one line from 1000px.
const HERO_HEIGHT_SX: ReservedHeight = {
  height: { xs: 608, sm: 548, md: 608, lg: 548 },
  [narrowPhone]: { height: 632 },
  "@media (min-width: 1000px) and (max-width: 1199.95px)": { height: 568 },
};

interface VignetteFrameProps {
  /** Right-aligned title bar content, e.g. the preview's pause button. */
  action?: ReactNode;
  /** The sections, top to bottom. Omit to show the placeholder. */
  children?: ReactNode;
  /** Lets other visuals reserve their own space instead of the hero's.
   * Defaults to the hero's own breakpoints. */
  height?: ReservedHeight;
  /** Replaces the still placeholder shown when there are no `children`.
   * Pass `null` for an empty body instead. */
  placeholder?: ReactNode | null;
}

// A mini app window. Its height is fixed, whatever is inside, so the
// visual can load later without moving the page.
export function VignetteFrame({ action, children, height = HERO_HEIGHT_SX, placeholder }: VignetteFrameProps) {
  const theme = useTheme();

  return (
    <Paper
      sx={{
        ...height,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        border: 1,
        borderColor: "divider",
        borderRadius: `${cardRadius}px`,
        boxShadow: elevationShadow(theme.palette.mode, 2),
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexShrink: 0,
          // Leaves room for the focus ring around a 36px button.
          height: 48,
          pl: 2,
          pr: 1,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        {/* Decorative here: the mark names itself "Caretree" otherwise. */}
        <Box aria-hidden sx={{ display: "flex" }}>
          <Logo variant="mark" size={20} />
        </Box>
        {action && <Box sx={{ ml: "auto" }}>{action}</Box>}
      </Box>
      <Box
        aria-hidden={!children}
        sx={{
          flexGrow: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          gap: { xs: 1.5, sm: 2 },
          px: { xs: 1.5, sm: 2 },
          pt: { xs: 1.5, sm: 2 },
          [smallPhone]: { px: 1 },
          ...pxTypeSx,
          bgcolor: "background.default",
        }}
      >
        {children ?? (placeholder === undefined ? <Placeholder /> : placeholder)}
      </Box>
    </Paper>
  );
}

// Echoes the preview's layout (family card, expense, activity) and stays
// still: if the preview never loads, this is what remains on screen.
function Placeholder() {
  return (
    <>
      <Paper sx={{ overflow: "hidden" }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", px: 3, py: 1.5, bgcolor: "action.hover" }}>
          <Shape width={28} height={28} radius="50%" />
          <Shape width={56} height={12} />
        </Stack>
        <Box sx={{ py: 0.5 }}>
          {["28%", "64%", "50%"].map((width) => (
            <Stack key={width} direction="row" spacing={1} sx={{ alignItems: "center", px: 2, height: 44 }}>
              <Shape width={18} height={18} />
              <Box sx={{ flexGrow: 1, pl: 1.5 }}>
                <Shape width={width} height={10} />
              </Box>
              <Shape width={52} height={24} radius={6} />
              <Shape width={28} height={28} radius="50%" />
            </Stack>
          ))}
        </Box>
      </Paper>
      <Paper sx={{ px: 2, py: 1.5 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", mb: 1.5 }}>
          {/* The description wraps where the window is narrow. */}
          <Lines widths={[200, 104]} height={{ xs: 60, sm: 39, md: 60, lg: 39 }} />
          <Shape width={60} height={24} radius={6} />
        </Stack>
        <Stack direction="row" spacing={1}>
          {[0, 1, 2].map((share) => (
            <Stack key={share} direction="row" sx={{ alignItems: "center", flex: 1, gap: 1 }}>
              <Box sx={{ [smallPhone]: { display: "none" } }}>
                <Shape width={28} height={28} radius="50%" />
              </Box>
              <Lines widths={[36, 44]} height={34} />
            </Stack>
          ))}
        </Stack>
      </Paper>
      <Stack spacing={2} sx={{ px: 2, pt: 1.5 }}>
        <Lines widths={["72%", 44]} height={41} />
        <Lines widths={["64%", 44]} height={41} />
      </Stack>
    </>
  );
}

interface LinesProps {
  widths: [number | string, number];
  /** Of the text they stand for. */
  height: number | Record<string, number>;
}

// Two lines of text, the second one smaller.
function Lines({ widths, height }: LinesProps) {
  return (
    <Stack sx={{ flexGrow: 1, minWidth: 0, height, justifyContent: "space-evenly" }}>
      <Shape width={widths[0]} height={10} />
      <Shape width={widths[1]} height={8} />
    </Stack>
  );
}

interface ShapeProps {
  width: number | string;
  height: number;
  radius?: number | string;
}

// `variant="rounded"` would use the theme's 10px radius, which turns shapes
// this small into pills.
function Shape({ width, height, radius = 4 }: ShapeProps) {
  return (
    <Skeleton
      variant="rectangular"
      animation={false}
      width={width}
      height={height}
      sx={{ flexShrink: 0, maxWidth: "95%", borderRadius: typeof radius === "number" ? `${radius}px` : radius }}
    />
  );
}

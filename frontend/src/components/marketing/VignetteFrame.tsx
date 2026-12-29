import { Box, Paper, Skeleton, Stack } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type { ReactNode } from "react";
import { elevationShadow } from "../../theme/elevation";
import { cardRadius } from "../../theme/theme";
import { Logo } from "../Logo";

interface VignetteFrameProps {
  /** Right-aligned title bar content, e.g. the preview's pause button. */
  action?: ReactNode;
  /** Omit to show the neutral placeholder. */
  children?: ReactNode;
}

// The hero's mini app window. Its height is fixed, whatever is inside, so
// the preview can load later without moving the page.
export function VignetteFrame({ action, children }: VignetteFrameProps) {
  const theme = useTheme();

  return (
    <Paper
      sx={{
        // Taller on phones, where the task rows wrap onto a second line.
        height: { xs: "40rem", sm: "35rem" },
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
          height: "2.75rem",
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
      <Box sx={{ flexGrow: 1, minHeight: 0, p: { xs: 1.5, sm: 2 }, bgcolor: "background.default" }}>
        {children ?? <Placeholder />}
      </Box>
    </Paper>
  );
}

// Echoes the preview's layout (family card, expense, activity) and stays
// still: if the preview never loads, this is what remains on screen.
function Placeholder() {
  return (
    <Stack aria-hidden spacing={{ xs: 1.5, sm: 2 }} sx={{ height: "100%" }}>
      <Paper sx={{ overflow: "hidden" }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", px: 2, py: 1.5, bgcolor: "action.hover" }}>
          <Shape width={28} height={28} radius="50%" />
          <Shape width={88} height={12} />
        </Stack>
        {["46%", "58%", "38%"].map((width) => (
          <Stack key={width} direction="row" spacing={1.5} sx={{ alignItems: "center", px: 2, height: 52 }}>
            <Shape width={18} height={18} />
            <Shape width={width} height={10} />
            <Box sx={{ flexGrow: 1 }} />
            <Shape width={52} height={20} radius={6} />
          </Stack>
        ))}
      </Paper>
      <Paper sx={{ p: 2 }}>
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Shape width="42%" height={12} />
          <Shape width={64} height={20} radius={6} />
        </Stack>
        <Stack direction="row" spacing={2}>
          {[0, 1, 2].map((share) => (
            <Stack key={share} direction="row" spacing={1} sx={{ alignItems: "center", flex: 1 }}>
              <Shape width={24} height={24} radius="50%" />
              <Shape width="50%" height={10} />
            </Stack>
          ))}
        </Stack>
      </Paper>
      <Stack sx={{ flexGrow: 1, justifyContent: "space-evenly", px: 2 }}>
        {["72%", "56%", "64%"].map((width) => (
          <Stack key={width} direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <Shape width={24} height={24} radius="50%" />
            <Shape width={width} height={10} />
          </Stack>
        ))}
      </Stack>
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
      sx={{ flexShrink: 0, borderRadius: typeof radius === "number" ? `${radius}px` : radius }}
    />
  );
}

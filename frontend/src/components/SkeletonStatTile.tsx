import { Box, Skeleton, Stack } from "@mui/material";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

// Mirrors DashboardPage.tsx's stat tile: a small icon-sized circle beside
// a label line stacked above a larger number line.
export function SkeletonStatTile() {
  const reduced = usePrefersReducedMotion();
  const animation = reduced ? false : "wave";

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <Skeleton variant="circular" width={20} height={20} animation={animation} />
      <Box>
        <Skeleton variant="text" width={64} height={16} animation={animation} />
        <Skeleton variant="text" width={40} height={28} animation={animation} />
      </Box>
    </Stack>
  );
}

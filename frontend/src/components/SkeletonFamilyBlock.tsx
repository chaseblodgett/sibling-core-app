import { Box, Divider, Grid, Paper, Skeleton, Stack } from "@mui/material";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { SkeletonStatTile } from "./SkeletonStatTile";

// Mirrors FamilySection.tsx's header + DashboardPage.tsx's stat-grid
// body: a tinted-looking header row (avatar + family name), a row of 4
// stat tiles, then a few short full-width lines standing in for
// recent-activity rows.
export function SkeletonFamilyBlock() {
  const reduced = usePrefersReducedMotion();
  const animation = reduced ? false : "wave";

  return (
    <Paper sx={{ overflow: "hidden" }}>
      <Box sx={{ px: 3, py: 1.5, bgcolor: "background.paper" }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          <Skeleton variant="circular" width={28} height={28} animation={animation} />
          <Skeleton variant="text" width={160} height={24} animation={animation} />
        </Stack>
      </Box>
      <Grid container spacing={0} sx={{ p: 2 }}>
        {[0, 1, 2, 3].map((i) => (
          <Grid key={i} size={{ xs: 6, sm: 3 }}>
            <SkeletonStatTile />
          </Grid>
        ))}
      </Grid>
      <Divider />
      <Box sx={{ p: 2 }}>
        <Stack spacing={1}>
          <Skeleton variant="text" width="90%" height={20} animation={animation} />
          <Skeleton variant="text" width="75%" height={20} animation={animation} />
        </Stack>
      </Box>
    </Paper>
  );
}

import { Divider, Paper, Skeleton, Stack } from "@mui/material";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

// Mirrors SettingsPage.tsx's real layout: title + subtitle line, then one
// Paper with two sections (a switch-shaped row, a select-shaped row)
// separated by a divider.
export function SkeletonSettingsForm() {
  const reduced = usePrefersReducedMotion();
  const animation = reduced ? false : "wave";

  return (
    <>
      <Skeleton variant="text" width={160} height={40} animation={animation} />
      <Skeleton variant="text" width="60%" height={20} animation={animation} sx={{ mb: 2 }} />

      <Paper sx={{ p: 3, maxWidth: 480 }}>
        <Skeleton variant="text" width={180} height={28} animation={animation} sx={{ mb: 1 }} />
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          <Skeleton variant="rounded" width={34} height={20} animation={animation} />
          <Skeleton variant="text" width="60%" height={20} animation={animation} />
        </Stack>

        <Divider sx={{ my: 2.5 }} />

        <Skeleton variant="text" width={140} height={28} animation={animation} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="90%" height={20} animation={animation} sx={{ mb: 1.5 }} />
        <Skeleton variant="rounded" width={140} height={36} animation={animation} />
      </Paper>
    </>
  );
}

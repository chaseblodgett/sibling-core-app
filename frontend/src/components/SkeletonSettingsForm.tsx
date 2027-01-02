import { Box, Paper, Skeleton, Stack } from "@mui/material";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

// Mirrors SettingsPage.tsx's real layout: the title, then four section cards
// (Profile, Password, Notifications, Account) at the page's 640px width.
// Each card is a heading, its description line, and a body roughly the
// shape of its controls.
export function SkeletonSettingsForm() {
  const reduced = usePrefersReducedMotion();
  const animation = reduced ? false : "wave";

  const heading = (width: number) => (
    <Box sx={{ mb: 2.5 }}>
      <Skeleton variant="text" width={width} height={32} animation={animation} />
      <Skeleton variant="text" width="55%" height={20} animation={animation} />
    </Box>
  );

  // "1 1 auto": shares a row's width, and keeps its 44px height in a column.
  const field = (
    <Skeleton variant="rounded" height={44} animation={animation} sx={{ flex: "1 1 auto" }} />
  );

  return (
    <>
      <Skeleton variant="text" width={160} height={48} animation={animation} sx={{ mb: 2 }} />

      <Stack spacing={3} sx={{ maxWidth: 640 }}>
        <Paper sx={{ p: { xs: 2.5, sm: 3 } }}>
          {heading(100)}
          <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 3 }}>
            <Skeleton variant="circular" width={56} height={56} animation={animation} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="40%" height={24} animation={animation} />
              <Skeleton variant="text" width="55%" height={20} animation={animation} />
            </Box>
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 3 }}>
            {field}
            {field}
          </Stack>
          <Stack direction="row" spacing={1.5} sx={{ mb: 3 }}>
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} variant="circular" width={36} height={36} animation={animation} />
            ))}
          </Stack>
          <Skeleton variant="rounded" width={72} height={36} animation={animation} />
        </Paper>

        <Paper sx={{ p: { xs: 2.5, sm: 3 } }}>
          {heading(170)}
          <Stack spacing={2.5}>
            {field}
            {field}
            <Skeleton variant="rounded" width={160} height={36} animation={animation} />
          </Stack>
        </Paper>

        <Paper sx={{ p: { xs: 2.5, sm: 3 } }}>
          {heading(140)}
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 2.5 }}>
            <Skeleton variant="rounded" width={34} height={20} animation={animation} />
            <Skeleton variant="text" width="60%" height={20} animation={animation} />
          </Stack>
          <Skeleton variant="text" width="90%" height={20} animation={animation} sx={{ mb: 1.5 }} />
          <Skeleton variant="rounded" width={140} height={36} animation={animation} />
        </Paper>

        <Paper sx={{ p: { xs: 2.5, sm: 3 } }}>
          {heading(100)}
          <Skeleton variant="rounded" width={140} height={36} animation={animation} />
        </Paper>
      </Stack>
    </>
  );
}

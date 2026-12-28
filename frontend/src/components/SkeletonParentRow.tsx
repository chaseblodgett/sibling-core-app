import { Box, Skeleton, Stack } from "@mui/material";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

// Mirrors ParentsPage.tsx's (and FamilyPage.tsx's) real row: a name +
// relation-chip line above a row of small text links, trailing icon
// buttons on the right — unlike SkeletonTaskRow, no leading avatar, since
// these rows don't have one.
export function SkeletonParentRow() {
  const reduced = usePrefersReducedMotion();
  const animation = reduced ? false : "wave";

  return (
    <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1, px: 2, py: 1 }}>
      <Box sx={{ flexGrow: 1 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 0.5 }}>
          <Skeleton variant="text" width={100} height={24} animation={animation} />
          <Skeleton variant="rounded" width={56} height={20} animation={animation} />
        </Stack>
        <Stack direction="row" spacing={1.5}>
          <Skeleton variant="text" width={70} height={18} animation={animation} />
          <Skeleton variant="text" width={70} height={18} animation={animation} />
        </Stack>
      </Box>
      <Stack direction="row" spacing={0.5}>
        <Skeleton variant="circular" width={28} height={28} animation={animation} />
        <Skeleton variant="circular" width={28} height={28} animation={animation} />
      </Stack>
    </Stack>
  );
}

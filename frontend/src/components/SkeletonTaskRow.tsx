import { ListItem, Skeleton, Stack } from "@mui/material";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

// Mirrors TasksPage.tsx's real task ListItem: an avatar-sized circle,
// a title, two chip-shaped placeholders (parent/assignee), and a
// trailing rectangle standing in for the status Select.
export function SkeletonTaskRow() {
  const reduced = usePrefersReducedMotion();
  const animation = reduced ? false : "wave";

  return (
    <ListItem>
      <Stack direction="row" spacing={2} sx={{ alignItems: "center", width: "100%" }}>
        <Skeleton variant="circular" width={36} height={36} animation={animation} />
        <Stack spacing={0.75} sx={{ flexGrow: 1 }}>
          <Skeleton variant="text" width="40%" height={24} animation={animation} />
          <Stack direction="row" spacing={1}>
            <Skeleton variant="rounded" width={60} height={20} animation={animation} />
            <Skeleton variant="rounded" width={60} height={20} animation={animation} />
          </Stack>
        </Stack>
        <Skeleton variant="rounded" width={140} height={32} animation={animation} />
      </Stack>
    </ListItem>
  );
}

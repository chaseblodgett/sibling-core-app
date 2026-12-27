import { Skeleton, Stack } from "@mui/material";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

// Mirrors DocumentsPage.tsx's document row: a file-icon-sized rounded
// square, a filename line, and two chip-shaped placeholders (size,
// category). A flex row rather than a ListItem so it also drops into a
// future card-grid layout.
export function SkeletonDocumentCard() {
  const reduced = usePrefersReducedMotion();
  const animation = reduced ? false : "wave";

  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: "center", p: 2 }}>
      <Skeleton variant="rounded" width={40} height={40} animation={animation} />
      <Stack spacing={0.75} sx={{ flexGrow: 1 }}>
        <Skeleton variant="text" width="50%" height={24} animation={animation} />
        <Stack direction="row" spacing={1}>
          <Skeleton variant="rounded" width={60} height={20} animation={animation} />
          <Skeleton variant="rounded" width={60} height={20} animation={animation} />
        </Stack>
      </Stack>
    </Stack>
  );
}

import { Box, Divider, Skeleton, Stack } from "@mui/material";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

const FIELD_COUNT = 6;

// Mirrors EmergencyCardPage.tsx's real layout: the back/print button row,
// then a centered 560px-wide card with a logo mark, two title lines, a
// divider, repeated label/value field pairs, another divider, and a
// caption footer line.
export function SkeletonEmergencyCard() {
  const reduced = usePrefersReducedMotion();
  const animation = reduced ? false : "wave";

  return (
    <>
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <Skeleton variant="rounded" width={150} height={36} animation={animation} />
        <Skeleton variant="rounded" width={100} height={36} animation={animation} />
      </Stack>

      <Box sx={{ maxWidth: 560, mx: "auto", border: "1px solid", borderColor: "divider", borderRadius: 2, p: 4 }}>
        <Skeleton variant="circular" width={22} height={22} animation={animation} sx={{ mb: 2 }} />
        <Skeleton variant="text" width="70%" height={40} animation={animation} />
        <Skeleton variant="text" width="45%" height={28} animation={animation} sx={{ mb: 1 }} />
        <Divider sx={{ my: 2 }} />

        {Array.from({ length: FIELD_COUNT }, (_, i) => (
          <Box key={i} sx={{ mb: 2 }}>
            <Skeleton variant="text" width={100} height={16} animation={animation} />
            <Skeleton variant="text" width="80%" height={24} animation={animation} />
          </Box>
        ))}

        <Divider sx={{ my: 2 }} />
        <Skeleton variant="text" width={220} height={18} animation={animation} />
      </Box>
    </>
  );
}

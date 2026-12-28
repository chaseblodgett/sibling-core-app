import { Box, Paper, Skeleton, Stack } from "@mui/material";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

const WEEK_COUNT = 5;
// A fixed, deterministic pattern of 0-2 task-pill placeholders per cell
// (rather than random) so the skeleton renders identically every time.
const PILL_PATTERN = [0, 1, 0, 2, 0, 0, 1];

// Mirrors CalendarPage.tsx's real layout: title + prev/today/next
// controls, then a 7-column grid of ~96px day cells, each with a day-
// number line and a scattering of task-pill-shaped bars.
export function SkeletonCalendarGrid() {
  const reduced = usePrefersReducedMotion();
  const animation = reduced ? false : "wave";

  return (
    <>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <Skeleton variant="text" width={140} height={40} animation={animation} />
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Skeleton variant="circular" width={32} height={32} animation={animation} />
          <Skeleton variant="text" width={160} height={28} animation={animation} />
          <Skeleton variant="circular" width={32} height={32} animation={animation} />
          <Skeleton variant="rounded" width={72} height={30} animation={animation} />
        </Stack>
      </Stack>
      <Paper sx={{ p: { xs: 1, sm: 2 }, overflowX: "auto" }}>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", minWidth: 700 }}>
          {Array.from({ length: WEEK_COUNT * 7 }, (_, i) => (
            <Box
              key={i}
              sx={{ minHeight: 96, border: "1px solid", borderColor: "divider", p: 0.75, display: "flex", flexDirection: "column", gap: 0.5 }}
            >
              <Skeleton variant="text" width={16} height={18} animation={animation} />
              {Array.from({ length: PILL_PATTERN[i % PILL_PATTERN.length] }, (_, j) => (
                <Skeleton key={j} variant="rounded" width="90%" height={16} animation={animation} />
              ))}
            </Box>
          ))}
        </Box>
      </Paper>
    </>
  );
}

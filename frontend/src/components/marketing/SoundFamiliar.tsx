import { Box, Container, Typography } from "@mui/material";
import { useInView } from "framer-motion";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { CaretreeList } from "./CaretreeList";
import { GroupChat } from "./GroupChat";
import { HEADER_OFFSET } from "./MarketingHeader";
import { useTravel } from "./useTravel";

// How far the page scrolls while the stage holds still, in svh, and how
// much of that the chat gets before it turns into the list.
const HOLD = 90;
const CHAT_HOLD = 55;

// The least window height the stage fits in: the most it measures on either
// side of the breakpoint, header included (625px and 481px), and a little
// to spare. In rem, so that larger text asks for a taller window.
const MIN_HEIGHT = { xs: "39.5rem", md: "32rem" };

// The least window height, from md, for the chat and the list at their
// bigger size. They'd fit in less (the stage measures 627px at most), but
// they'd crowd it.
const LARGE_MIN_HEIGHT = "46rem";

/**
 * A messy group chat that turns into a Caretree list as the page scrolls.
 * The stage sticks under the header while its track scrolls past: scrolling
 * picks the state, and the change itself plays on a clock.
 *
 * With reduced motion, or in a window too short for the stage, nothing
 * sticks or moves, and the chat and the list are both simply there.
 */
export function SoundFamiliar() {
  const captionId = useId();
  const headingId = useId();
  const reducedMotion = usePrefersReducedMotion();
  const { ref: fitRef, fits } = useFits(true);
  const { ref: largeRef, fits: fitsLarge } = useFits(false);
  const staged = fits && !reducedMotion;
  // Side by side, they have half the width each, too little for it.
  const large = staged && fitsLarge;

  const { containerRef, travelRefs, transforms } = useTravel(staged);

  // Both margins stretch far above the screen, so being past a point counts
  // as being in view, even when one jump carries the page over it.
  const arrived = useInView(containerRef, { once: true, margin: "100000px 0px -35% 0px" });
  const turnRef = useRef<HTMLDivElement>(null);
  const turned = useInView(turnRef, { margin: "100000px 0px -100% 0px" });

  return (
    <Box
      component="section"
      aria-labelledby={headingId}
      sx={{ position: "relative", bgcolor: "background.paper", borderTop: 1, borderBottom: 1, borderColor: "divider" }}
    >
      <Box
        ref={fitRef}
        aria-hidden
        sx={{
          ...probe,
          height: { xs: `calc(100svh - ${MIN_HEIGHT.xs})`, md: `calc(100svh - ${MIN_HEIGHT.md})` },
        }}
      />
      <Box ref={largeRef} aria-hidden sx={{ ...probe, height: { xs: 0, md: `calc(100svh - ${LARGE_MIN_HEIGHT})` } }} />
      {/* Passes the top of the screen at the moment the chat turns. */}
      <Box
        ref={turnRef}
        aria-hidden
        sx={{ position: "absolute", top: `calc(${CHAT_HOLD}svh - ${HEADER_OFFSET})`, width: "1px", height: "1px" }}
      />
      <Box sx={staged ? { height: `calc(${100 + HOLD}svh - ${HEADER_OFFSET})` } : undefined}>
        <Box
          sx={
            staged
              ? {
                  position: "sticky",
                  top: HEADER_OFFSET,
                  minHeight: `calc(100svh - ${HEADER_OFFSET})`,
                  display: "flex",
                  alignItems: "center",
                  py: 3,
                }
              : { py: { xs: 8, md: 10 } }
          }
        >
          <Container
            sx={{
              maxWidth: 1200,
              ...(staged && {
                display: "grid",
                gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 5fr) minmax(0, 7fr)" },
                columnGap: { md: 6, lg: 8 },
                alignItems: "center",
              }),
            }}
          >
            <Box sx={{ mb: staged ? { xs: 3, md: 0 } : { xs: 4, md: 5 } }}>
              <Typography id={headingId} variant="h2" sx={{ fontSize: { xs: 28, md: 42, lg: 48 }, mb: 1 }}>
                Sound familiar?
              </Typography>
              <Typography id={captionId} sx={{ color: "text.secondary" }}>
                A real group chat, on a bad week.
              </Typography>
            </Box>
            <Box
              ref={containerRef}
              sx={{
                position: "relative",
                display: "grid",
                gridTemplateColumns: { xs: "minmax(0, 1fr)", md: staged ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))" },
                columnGap: { md: 6, lg: 8 },
                rowGap: 5,
                alignItems: "center",
                // One cell for both, so turning one into the other never
                // changes the height.
                ...(staged && { "& > *": { gridArea: "1 / 1" } }),
              }}
            >
              <GroupChat
                labelledBy={captionId}
                staged={staged}
                large={large}
                arrived={arrived || !staged}
                resolved={staged && turned}
                transforms={transforms}
                travelRefs={travelRefs}
              />
              <CaretreeList staged={staged} large={large} shown={turned || !staged} travelRefs={travelRefs} />
            </Box>
          </Container>
        </Box>
      </Box>
    </Box>
  );
}

const probe = { position: "absolute", visibility: "hidden", width: "1px" };

/**
 * Whether the window is taller than a limit: the probe it returns a ref for
 * has a height only if there is some to spare.
 *
 * Not a `min-height` media query, because on a phone that can change as the
 * browser's own bars come and go, which would swap the layout in the middle
 * of a scroll. `svh` doesn't move. A browser without it gets no height, and
 * so the layout that needs none.
 *
 * `initial` is only for the first render, which is corrected before it's
 * painted.
 */
function useFits(initial: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(initial);

  useLayoutEffect(() => {
    const element = ref.current!;
    const update = () => setFits(element.offsetHeight > 0);
    // The observer is too late for the first paint.
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, fits };
}

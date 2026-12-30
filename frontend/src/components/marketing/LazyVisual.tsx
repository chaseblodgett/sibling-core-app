import { Box } from "@mui/material";
import { Suspense, useLayoutEffect, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { cardRadius } from "../../theme/theme";
import { PreviewBoundary } from "./PreviewBoundary";
import type { ReservedHeight } from "./VignetteFrame";

// How close the visual has to get to the viewport before it mounts (and
// its own chunk starts downloading) — far enough that it's ready by the
// time scrolling reaches it, close enough that every visual on the page
// doesn't load at once.
const NEAR_VIEWPORT_PX = 600;

interface LazyVisualProps {
  /** The result of `lazy(...)`, defined once at module scope — a fresh
   * component identity on every render would remount (and redownload)
   * it. */
  component: ComponentType;
  /** Reserved so mounting later causes no layout shift, at every width
   * down to 320px. The visual fills it. */
  height: ReservedHeight;
  /** Shown until the visual loads, and for good if it fails. Pass `null`
   * for a visual that has no panel of its own. */
  placeholder?: ReactNode;
}

/**
 * Mounts a code-split product visual once it's within ~600px of the
 * viewport, behind Suspense and the hero's own `PreviewBoundary` so a
 * failed chunk or a render error leaves the placeholder in place instead
 * of breaking the rest of the page.
 */
export function LazyVisual({ component: Visual, height, placeholder = <StillPanel /> }: LazyVisualProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Fires at once for an element already within range (including one
    // already on screen) — no separate initial check needed.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect(); // stays mounted once loaded
      },
      { rootMargin: `${NEAR_VIEWPORT_PX}px 0px` },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Box ref={ref} sx={height}>
      {near ? (
        <PreviewBoundary fallback={placeholder}>
          <Suspense fallback={placeholder}>
            <Visual />
          </Suspense>
        </PreviewBoundary>
      ) : (
        placeholder
      )}
    </Box>
  );
}

// A quiet still panel, sized to fill the reserved height — no shimmer,
// no shape guesses about what's loading, just a flat surface.
function StillPanel() {
  return (
    <Box
      aria-hidden
      sx={{ height: "100%", borderRadius: `${cardRadius}px`, bgcolor: "background.paper", border: 1, borderColor: "divider" }}
    />
  );
}

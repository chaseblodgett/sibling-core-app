import { Box } from "@mui/material";
import { Suspense, useLayoutEffect, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { cardRadius } from "../../theme/theme";
import { PreviewBoundary } from "./PreviewBoundary";
import type { ReservedHeight } from "./VignetteFrame";

// Far enough ahead that a visual is ready by the time it's scrolled to.
const NEAR_VIEWPORT_PX = 600;

interface LazyVisualProps {
  /** The result of `lazy(...)`, defined once at module scope. */
  component: ComponentType;
  /** Reserved at every width, so mounting never shifts the page. */
  height: ReservedHeight;
  /** Shown until the visual loads, and for good if it fails. Pass `null`
   * for a visual that has no panel of its own. */
  placeholder?: ReactNode;
}

/**
 * Loads a product visual once it nears the viewport. If its chunk fails to
 * load or it throws, the placeholder stays.
 */
export function LazyVisual({ component: Visual, height, placeholder = <StillPanel /> }: LazyVisualProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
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

function StillPanel() {
  return (
    <Box
      aria-hidden
      sx={{ height: "100%", borderRadius: `${cardRadius}px`, bgcolor: "background.paper", border: 1, borderColor: "divider" }}
    />
  );
}

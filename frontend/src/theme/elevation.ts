import type { SxProps, Theme } from "@mui/material/styles";
import { motionDuration } from "./motion";

type Mode = "light" | "dark";

// DESIGN.md's 3 elevation tiers: 0 (flat, hairline border, no shadow —
// the baseline, not produced here), 1 (card), 2 (floated). Each pairs a
// subtle top-edge inset highlight (a hairline-thin "catch the light" rim)
// with a soft drop shadow, tuned separately per mode since a light ground
// needs a much lower-opacity shadow to avoid looking muddy.
export function elevationShadow(mode: Mode, tier: 1 | 2): string {
  if (mode === "dark") {
    return tier === 1
      ? "inset 0 1px 0 0 rgba(255,255,255,0.05), rgba(0,0,0,0.45) 0px 4px 14px 0px"
      : "inset 0 1px 0 0 rgba(255,255,255,0.06), rgba(0,0,0,0.5) 0px 20px 44px -12px";
  }
  return tier === 1
    ? "inset 0 1px 0 0 rgba(255,255,255,0.6), rgba(32,23,12,0.10) 0px 4px 14px 0px"
    : "inset 0 1px 0 0 rgba(255,255,255,0.7), rgba(32,23,12,0.14) 0px 20px 44px -12px";
}

// Shared by glassSurfaceSx and glassHeaderSx below so the two never drift
// apart — a translucent tint of the mode's own canvas rather than a
// generic white/black blur, so it still reads as Caretree underneath the
// blur. Safari before 18 only reads the -webkit- name.
function glassTokens(mode: Mode): {
  backdropFilter: string;
  WebkitBackdropFilter: string;
  backgroundColor: string;
  borderColor: string;
} {
  if (mode === "dark") {
    return {
      backdropFilter: "blur(16px) saturate(140%)",
      WebkitBackdropFilter: "blur(16px) saturate(140%)",
      backgroundColor: "rgba(24,28,21,0.72)",
      borderColor: "rgba(255,255,255,0.08)",
    };
  }
  return {
    backdropFilter: "blur(16px) saturate(140%)",
    WebkitBackdropFilter: "blur(16px) saturate(140%)",
    backgroundColor: "rgba(255,255,255,0.72)",
    borderColor: "rgba(0,0,0,0.06)",
  };
}

// Glass/blur surface for overlays (command palette, modal scrims).
export function glassSurfaceSx(mode: Mode): SxProps<Theme> {
  const { backdropFilter, WebkitBackdropFilter, backgroundColor, borderColor } = glassTokens(mode);
  return {
    backdropFilter,
    WebkitBackdropFilter,
    backgroundColor,
    border: `1px solid ${borderColor}`,
  };
}

// Same blur/saturate/tint as glassSurfaceSx, but only a bottom border —
// the header spans the full viewport width, so a border on every edge
// would draw a seam down the sides of the screen as well.
export function glassHeaderSx(mode: Mode): SxProps<Theme> {
  const { backdropFilter, WebkitBackdropFilter, backgroundColor, borderColor } = glassTokens(mode);
  return {
    backdropFilter,
    WebkitBackdropFilter,
    backgroundColor,
    borderBottom: `1px solid ${borderColor}`,
  };
}

// Hover/press affordance for interactive cards — a small lift on hover
// (tier-1 shadow appears), settling back flat on press. Timed off the
// shared motion tokens so it matches the rest of the app's feedback
// timing instead of an ad-hoc duration. The shadow change is feedback
// (always on); the lift itself is movement, so — same pattern as
// MarketingPage.tsx's heroReveal — the transform/transition are gated
// under a CSS media query rather than a JS hook, since this is a plain
// sx object with no component of its own to call usePrefersReducedMotion in.
export function interactiveCardSx(mode: Mode): SxProps<Theme> {
  return {
    "@media (prefers-reduced-motion: no-preference)": {
      transition: `transform ${motionDuration.base}s, box-shadow ${motionDuration.base}s`,
    },
    "&:hover": {
      boxShadow: elevationShadow(mode, 1),
      "@media (prefers-reduced-motion: no-preference)": {
        transform: "translateY(-1px)",
      },
    },
    "&:active": {
      boxShadow: "none",
      "@media (prefers-reduced-motion: no-preference)": {
        transition: `transform ${motionDuration.fast}s, box-shadow ${motionDuration.fast}s`,
        transform: "translateY(0)",
      },
    },
  };
}

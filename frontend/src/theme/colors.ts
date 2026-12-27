// The two color sets `theme.ts`'s `buildTheme(mode)` factory picks from.
// Same token shape in both — DESIGN.md's 60/30/10 pine/clay system — so
// neither mode is a naive invert of the other; light's values are
// hand-picked for a warm paper ground rather than derived automatically.
export type ThemeColors = {
  primary: string;
  primaryPressed: string;
  primaryTint: string;
  onPrimary: string;
  linkBlue: string;
  linkBluePressed: string;
  canvas: string;
  surface: string;
  surfaceSoft: string;
  hairline: string;
  hairlineSoft: string;
  hairlineStrong: string;
  inkDeep: string;
  ink: string;
  charcoal: string;
  slate: string;
  steel: string;
  muted: string;
  onDark: string;
  success: string;
  warning: string;
  error: string;
};

// DESIGN.md `colors` (dark) — 60 (charcoal canvas/surfaces) / 30 (stone
// dividers, warm-white text) / 10 (pine accent, with clay as its
// sparing secondary note).
export const darkColors: ThemeColors = {
  primary: "#4f9c73",
  primaryPressed: "#3f8660",
  primaryTint: "#24352a",
  onPrimary: "#0f1a12",
  linkBlue: "#6fa8c9",
  linkBluePressed: "#8fbfdb",
  canvas: "#20251c",
  surface: "#181c15",
  surfaceSoft: "#262c1f",
  hairline: "#39402f",
  hairlineSoft: "#2d331f",
  hairlineStrong: "#49523c",
  inkDeep: "#ffffff",
  ink: "#eeeee3",
  charcoal: "#e8e4d5",
  slate: "#a3ab96",
  steel: "#7c8470",
  muted: "#5c6350",
  onDark: "#ffffff",
  success: "#6fc488",
  warning: "#d98a5f",
  error: "#e0695c",
};

// DESIGN.md `colors` (light) — a true sibling of dark, not an inverted
// copy: warm paper canvas/surfaces, the same pine/clay brand family,
// deepened where a light ground needs more contrast to hold 4.5:1.
export const lightColors: ThemeColors = {
  primary: "#2f7a52",
  primaryPressed: "#255f40",
  primaryTint: "#e3efe6",
  onPrimary: "#ffffff",
  linkBlue: "#2f6e8f",
  linkBluePressed: "#1f566f",
  canvas: "#fffdfa",
  surface: "#f4f0e6",
  surfaceSoft: "#ece6d6",
  hairline: "#e4ddc9",
  hairlineSoft: "#ece6d6",
  hairlineStrong: "#cdc3a8",
  inkDeep: "#000000",
  ink: "#201d16",
  charcoal: "#2a2518",
  slate: "#6b6354",
  steel: "#8b8572",
  muted: "#978f74",
  onDark: "#ffffff",
  success: "#2f7a4a",
  warning: "#b5602f",
  error: "#c13f30",
};

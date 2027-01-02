import type { Family } from "../types";

export interface FamilyColor {
  /** Saturated tint background — DESIGN.md's card-tint-* palette. */
  bg: string;
  /** Bright accent — left border / swatch / icon. */
  border: string;
  /** Same-hue tone — readable as text on `bg`. */
  text: string;
}

// DESIGN.md's card-tint-* "garden" palette — six grounded, clearly
// distinct hues (sage, clay, dusty blue, gold, plum, bark), each a dark
// tint with a bright border and a light readable text tone so they hold
// up against the dark canvas. None of them is the brand's own pine
// green, so a family's tag never reads as a second "primary" color. Six
// is enough to stay visually distinct; beyond that it cycles, same as
// any categorical color scale.
const DARK_PALETTE: FamilyColor[] = [
  { bg: "#26332a", border: "#6fae7c", text: "#cfe4d2" }, // sage
  { bg: "#3a271d", border: "#d98a5f", text: "#f0d2bf" }, // clay
  { bg: "#22303a", border: "#6fa8c9", text: "#cfe3ee" }, // dusty blue
  { bg: "#39301a", border: "#d9ab52", text: "#f0ddb0" }, // gold
  { bg: "#2f2433", border: "#a97fc0", text: "#e6d4ee" }, // plum
  { bg: "#322a1f", border: "#a3815a", text: "#e4d4bd" }, // bark
];

// Light-mode sibling of DARK_PALETTE, same six-hue order — a pale tint
// background with a saturated border and a deep same-hue text color (all
// 6 pairs verified >= 7.8:1 contrast, well past the 4.5:1 floor).
const LIGHT_PALETTE: FamilyColor[] = [
  { bg: "#e7f0e9", border: "#4f9c6c", text: "#1f4a30" }, // sage
  { bg: "#f6e3d6", border: "#c1713f", text: "#6b3012" }, // clay
  { bg: "#e2eef5", border: "#4a86a8", text: "#1d425a" }, // dusty blue
  { bg: "#f5ecd2", border: "#b98b2e", text: "#5c430f" }, // gold
  { bg: "#eee3f2", border: "#8a5aa8", text: "#432a54" }, // plum
  { bg: "#efe6d7", border: "#8a6b45", text: "#4a3920" }, // bark
];

/**
 * Assigns each family a stable color for the session, by its position in
 * the user's family list (not a hash of the id) — simplest thing that
 * keeps a given family the same color across every page without needing
 * to persist anything.
 */
export function familyColorMap(families: Pick<Family, "id">[], mode: "light" | "dark"): Map<string, FamilyColor> {
  const palette = mode === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
  const map = new Map<string, FamilyColor>();
  families.forEach((f, i) => map.set(f.id, palette[i % palette.length]));
  return map;
}

/** The full color set for the meter's three tones (sage, clay, gold). */
export function gardenTone(tone: "sage" | "clay" | "gold", mode: "light" | "dark"): FamilyColor {
  const index = { sage: 0, clay: 1, gold: 3 }[tone];
  return (mode === "dark" ? DARK_PALETTE : LIGHT_PALETTE)[index];
}

/** The sage hue's border color, for callers that need a fallback when a task has no family color. */
export function defaultBorderColor(mode: "light" | "dark"): string {
  return (mode === "dark" ? DARK_PALETTE : LIGHT_PALETTE)[0].border;
}

/**
 * A stable garden-palette color for a person (the sidebar user menu's
 * avatar), hashed from their id rather than a list position — unlike
 * families, a single user has no natural index into the palette.
 */
export function userColor(id: string, mode: "light" | "dark"): FamilyColor {
  const palette = mode === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return palette[Math.abs(hash) % palette.length];
}

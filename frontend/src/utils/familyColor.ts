import { darkColors } from "../theme/colors";
import type { Family, GardenHue } from "../types";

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

/** The six hues in palette order, with the names Settings' avatar swatches use. */
export const GARDEN_HUES: readonly { hue: GardenHue; name: string }[] = [
  { hue: "sage", name: "Sage" },
  { hue: "clay", name: "Clay" },
  { hue: "dusty_blue", name: "Dusty blue" },
  { hue: "gold", name: "Gold" },
  { hue: "plum", name: "Plum" },
  { hue: "bark", name: "Bark" },
];

/** The full color set for one garden hue. */
export function gardenTone(hue: GardenHue, mode: "light" | "dark"): FamilyColor {
  const index = GARDEN_HUES.findIndex((h) => h.hue === hue);
  return (mode === "dark" ? DARK_PALETTE : LIGHT_PALETTE)[index];
}

/** The sage hue's border color, for callers that need a fallback when a task has no family color. */
export function defaultBorderColor(mode: "light" | "dark"): string {
  return (mode === "dark" ? DARK_PALETTE : LIGHT_PALETTE)[0].border;
}

type AvatarOwner = { id: string; avatar_color?: GardenHue | null };

/**
 * A person's avatar hue: the one they chose in Settings, else a stable one
 * hashed from their id rather than a list position — unlike families, a
 * single user has no natural index into the palette.
 */
export function userHue(user: AvatarOwner): GardenHue {
  if (user.avatar_color) return user.avatar_color;
  let hash = 0;
  for (let i = 0; i < user.id.length; i++) {
    hash = (hash * 31 + user.id.charCodeAt(i)) | 0;
  }
  return GARDEN_HUES[Math.abs(hash) % GARDEN_HUES.length].hue;
}

/** The color set for a person's avatar (sidebar user menu, More sheet, Settings). */
export function userColor(user: AvatarOwner, mode: "light" | "dark"): FamilyColor {
  return gardenTone(userHue(user), mode);
}

/**
 * Text or icon color on a garden `border` tone (avatar initials, a selected
 * swatch's check). White in light mode; the dark theme's on-primary ink in
 * dark, where white is under 3:1 on the brighter borders (ink is ≥ 4.97:1
 * on all six).
 */
export function onTone(mode: "light" | "dark"): string {
  return mode === "dark" ? darkColors.onPrimary : "#fff";
}

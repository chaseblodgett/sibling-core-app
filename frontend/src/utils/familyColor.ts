import type { Family } from "../types";

export interface FamilyColor {
  /** Dark saturated tint background — DESIGN.md's card-tint-* palette. */
  bg: string;
  /** Bright accent — left border / swatch / icon. */
  border: string;
  /** Light same-hue tone — readable as text on `bg`. */
  text: string;
}

// DESIGN.md's card-tint-* "garden" palette — six grounded, clearly
// distinct hues (sage, clay, dusty blue, gold, plum, bark), each a dark
// tint with a bright border and a light readable text tone so they hold
// up against the dark canvas. None of them is the brand's own pine
// green, so a family's tag never reads as a second "primary" color. Six
// is enough to stay visually distinct; beyond that it cycles, same as
// any categorical color scale.
const PALETTE: FamilyColor[] = [
  { bg: "#26332a", border: "#6fae7c", text: "#cfe4d2" }, // sage
  { bg: "#3a271d", border: "#d98a5f", text: "#f0d2bf" }, // clay
  { bg: "#22303a", border: "#6fa8c9", text: "#cfe3ee" }, // dusty blue
  { bg: "#39301a", border: "#d9ab52", text: "#f0ddb0" }, // gold
  { bg: "#2f2433", border: "#a97fc0", text: "#e6d4ee" }, // plum
  { bg: "#322a1f", border: "#a3815a", text: "#e4d4bd" }, // bark
];

/**
 * Assigns each family a stable color for the session, by its position in
 * the user's family list (not a hash of the id) — simplest thing that
 * keeps a given family the same color across every page without needing
 * to persist anything.
 */
export function familyColorMap(families: Family[]): Map<string, FamilyColor> {
  const map = new Map<string, FamilyColor>();
  families.forEach((f, i) => map.set(f.id, PALETTE[i % PALETTE.length]));
  return map;
}

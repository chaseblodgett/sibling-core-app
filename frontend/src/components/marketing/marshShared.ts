// Pieces every Marsh-family fixture module shares: the three siblings
// (plan.go's fixed order), the demo family record, the two day-offset
// helpers for timestamps vs. due dates, and the sibling/garden-color
// pairing every avatar-drawing visual needs. Every other `marsh*.ts`
// fixture imports from here instead of redeclaring these.
import type { Family } from "../../types";
import type { FamilyColor } from "../../utils/familyColor";
import { familyColorMap } from "../../utils/familyColor";

/** A demo sibling, trimmed to what a product visual needs to render an avatar. */
export interface MarshSibling {
  id: string;
  fullName: string;
}

export interface SiblingWithColor extends MarshSibling {
  color: FamilyColor;
}

/**
 * Pairs each Marsh sibling with a stable garden color by position
 * (`familyColorMap` keys off `id`, and a `MarshSibling`'s shape already
 * satisfies its `Pick<Family, "id">` parameter) — DESIGN.md's
 * hero-vignette rule that "the siblings take the first three garden
 * colours in order, so they always differ," reused by every Marsh
 * product visual, not just the hero's.
 */
export function withSiblingColors(siblings: MarshSibling[], mode: "light" | "dark"): SiblingWithColor[] {
  const colors = familyColorMap(siblings, mode);
  return siblings.map((sibling) => ({ ...sibling, color: colors.get(sibling.id)! }));
}

// plan.go's siblingDaniel/siblingSarah/siblingKevin order (BuildPlan's
// Siblings array) — every *SiblingIndex field in content.go indexes into
// this same order.
export const siblingDaniel: MarshSibling = { id: "marsh-sibling-daniel", fullName: "Daniel Marsh" };
export const siblingSarah: MarshSibling = { id: "marsh-sibling-sarah", fullName: "Sarah Marsh" };
export const siblingKevin: MarshSibling = { id: "marsh-sibling-kevin", fullName: "Kevin Marsh" };

export const marshSiblings: MarshSibling[] = [siblingDaniel, siblingSarah, siblingKevin];

/** The demo family's id — a constant, not time-dependent, for fixtures that only need to stamp `family_id`. */
export const MARSH_FAMILY_ID = "marsh-family";

// For timestamps, where elapsed time is what matters. Like content.go's
// days(now, n).
export function offsetDays(now: Date, n: number): string {
  const d = new Date(now);
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

// Due dates are read back as a UTC calendar day, so this stores the
// visitor's own calendar day as UTC midnight. offsetDays would be a day
// off near midnight.
export function dueDateOffset(now: Date, n: number): string {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + n)).toISOString();
}

/** plan.go's BuildPlan creates the family 21 days before `now` — every other fixture's `created_at` reuses this same moment. */
export function marshFamilyCreatedAt(now: Date): string {
  return offsetDays(now, -21);
}

export function buildMarshFamily(now: Date): Family {
  const createdAt = marshFamilyCreatedAt(now);
  return {
    id: MARSH_FAMILY_ID,
    name: "Marsh",
    invite_code: "MARSH-DEMO",
    created_by: siblingDaniel.id,
    created_at: createdAt,
    updated_at: createdAt,
  };
}

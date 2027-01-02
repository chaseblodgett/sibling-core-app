// A person's garden hue (avatar colour) and the helpers around it. Apart
// from familyColor.ts, which the marketing page loads, so `/` doesn't carry
// what only the app and the auth forms use.
import { darkColors } from "../theme/colors";
import type { GardenHue } from "../types";
import { DARK_PALETTE, LIGHT_PALETTE, type FamilyColor } from "./familyColor";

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

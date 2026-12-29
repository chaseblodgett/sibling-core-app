// Straight from utils/familyColor.ts's DARK_PALETTE/LIGHT_PALETTE
// (DESIGN.md's card-tint-* "garden" tokens) — the marketing page
// borrows the app's own family-color language for its scenario cards
// and widget mockups, rather than inventing a separate marketing
// palette. Each hue keeps the same feature association everywhere on the
// page, so a color always means the same thing. Re-declared here (not
// imported from familyColor.ts) because this hue-to-feature mapping is
// fixed rather than assigned by family position. A function of mode
// rather than a constant, since the page renders in both themes.
export function useMarketingPalette(mode: "light" | "dark") {
  if (mode === "dark") {
    return {
      clay: { bg: "#3a271d", border: "#d98a5f", text: "#f0d2bf" },
      sage: { bg: "#26332a", border: "#6fae7c", text: "#cfe4d2" },
      dustyBlue: { bg: "#22303a", border: "#6fa8c9", text: "#cfe3ee" },
      gold: { bg: "#39301a", border: "#d9ab52", text: "#f0ddb0" },
      plum: { bg: "#2f2433", border: "#a97fc0", text: "#e6d4ee" },
      primary: "#4f9c73",
      primaryPressed: "#3f8660",
    };
  }
  return {
    clay: { bg: "#f6e3d6", border: "#c1713f", text: "#6b3012" },
    sage: { bg: "#e7f0e9", border: "#4f9c6c", text: "#1f4a30" },
    dustyBlue: { bg: "#e2eef5", border: "#4a86a8", text: "#1d425a" },
    gold: { bg: "#f5ecd2", border: "#b98b2e", text: "#5c430f" },
    plum: { bg: "#eee3f2", border: "#8a5aa8", text: "#432a54" },
    primary: "#2f7a52",
    primaryPressed: "#255f40",
  };
}

export type MarketingPalette = ReturnType<typeof useMarketingPalette>;

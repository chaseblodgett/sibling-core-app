import { Box } from "@mui/material";

interface KeyChipProps {
  children: string;
  size?: "small" | "medium";
}

/**
 * One visual treatment for "a keyboard key," shared by the sidebar's ⌘K
 * hint and the shortcuts sheet's full reference table — previously two
 * independent styles (different height/fontSize, one bordered, one not)
 * for the same concept shown side by side in the app.
 */
export function KeyChip({ children, size = "medium" }: KeyChipProps) {
  const dims = size === "small" ? { minWidth: 20, height: 20, fontSize: 11 } : { minWidth: 24, height: 24, fontSize: 12 };
  return (
    <Box
      component="kbd"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        px: 0.75,
        // A fixed pixel radius (not theme.shape.borderRadius, which would
        // scale with height and make the small/medium sizes read as two
        // different shapes — one a pill, one a keycap) keeps both sizes
        // looking like the same "keyboard key" system.
        borderRadius: "6px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "action.selected",
        color: "text.secondary",
        fontFamily: "inherit",
        fontWeight: 600,
        lineHeight: 1,
        ...dims,
      }}
    >
      {children}
    </Box>
  );
}

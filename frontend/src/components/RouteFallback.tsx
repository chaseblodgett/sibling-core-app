import { Box } from "@mui/material";

interface RouteFallbackProps {
  /** "page" fills the viewport (nothing else on screen yet); "content"
   * fills only the app shell's content area, beside the sidebar. */
  variant?: "page" | "content";
}

/**
 * What shows while a route's code is still downloading: the page background
 * and nothing else. No spinner, text or animation, because it's usually on
 * screen for a moment at most, and a flash of either reads as a glitch.
 */
export function RouteFallback({ variant = "page" }: RouteFallbackProps) {
  return <Box aria-busy="true" sx={{ minHeight: variant === "page" ? "100dvh" : "60vh", bgcolor: "background.default" }} />;
}

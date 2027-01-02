import { Box, Button, Typography } from "@mui/material";
import { Component } from "react";
import type { ReactNode } from "react";

interface RouteErrorBoundaryProps {
  /** Matches RouteFallback's: "page" fills the viewport, "content" only the
   * app shell's content area, so the sidebar and tab bar stay usable. */
  variant?: "page" | "content";
  /** When this changes (the path, say), a shown error clears and the
   * children get another try. */
  resetKey?: string;
  /** What didn't load, for a boundary around only part of a page. */
  title?: string;
  children: ReactNode;
}

interface RouteErrorBoundaryState {
  failed: boolean;
  resetKey?: string;
}

/**
 * Catches a route whose code fails to download (a dropped connection, or a
 * chunk removed by a redeploy) or that throws while rendering, so one page
 * can't take the whole app down with it. A class, because React has no
 * hook-based equivalent.
 */
export class RouteErrorBoundary extends Component<RouteErrorBoundaryProps, RouteErrorBoundaryState> {
  state: RouteErrorBoundaryState = { failed: false, resetKey: this.props.resetKey };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  static getDerivedStateFromProps(props: RouteErrorBoundaryProps, state: RouteErrorBoundaryState) {
    return props.resetKey === state.resetKey ? null : { failed: false, resetKey: props.resetKey };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const page = (this.props.variant ?? "page") === "page";
    return (
      <Box
        role="alert"
        sx={{
          textAlign: "center",
          px: 3,
          ...(page
            ? { minHeight: "100dvh", bgcolor: "background.default", display: "flex", flexDirection: "column", justifyContent: "center" }
            : { py: { xs: 6, sm: 10 } }),
        }}
      >
        <Typography variant="h6" component="p" gutterBottom>
          {this.props.title ?? "This page didn't load."}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360, mx: "auto", mb: 2.5 }}>
          Check your connection, then reload.
        </Typography>
        <Box>
          <Button variant="contained" onClick={() => window.location.reload()}>
            Reload
          </Button>
        </Box>
      </Box>
    );
  }
}

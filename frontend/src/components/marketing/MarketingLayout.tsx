import { Box } from "@mui/material";
import type { ReactNode } from "react";
import { MarketingFooter } from "./MarketingFooter";
import { MarketingHeader } from "./MarketingHeader";
import { useMarketingCta } from "./useMarketingCta";

/** Wraps every public marketing page (`/`, and `/about`, `/privacy`, `/terms`) in the same header and footer. */
export function MarketingLayout({ children }: { children: ReactNode }) {
  const { signedIn, primaryCta } = useMarketingCta();

  return (
    // clip, not hidden: hidden makes this box a scroll container, and the
    // sticky header would stick to it instead of the viewport.
    <Box
      sx={{ bgcolor: "background.default", minHeight: "100vh", overflowX: "clip", display: "flex", flexDirection: "column" }}
    >
      <MarketingHeader signedIn={signedIn} primaryCta={primaryCta} />

      {/* flex: 1 so a page shorter than the viewport still keeps the
          footer at the bottom of the window instead of right under its content. */}
      <Box component="main" sx={{ flex: 1 }}>
        {children}
      </Box>

      <MarketingFooter signedIn={signedIn} />
    </Box>
  );
}

import { Box } from "@mui/material";
import { LazyMotion } from "framer-motion";
import { useCallback, useState } from "react";
import type { ReactNode } from "react";
import { afterFirstPaint } from "../../utils/afterFirstPaint";
import { MarketingFooter } from "./MarketingFooter";
import { MarketingHeader } from "./MarketingHeader";
import { useMarketingCta } from "./useMarketingCta";

// Marketing components animate with `m`, the slim motion component, and get
// its animation features from here: fetched on their own once the page has
// painted, rather than the full `motion` component shipping in the entry
// chunk. `strict` makes a stray full `motion` component under this layout
// an error.
const loadMotionFeatures = () =>
  afterFirstPaint()
    .then(() => import("./motionFeatures"))
    .then((module) => module.default);

// If the features never arrive, whatever was waiting to animate in is
// still sitting at its starting style (a scroll reveal's opacity 0), so
// show it as it would have ended up. framer sets those inline; the one
// other inline transform on these pages (GroupChat's) opts out.
const motionFailedSx = {
  "& [style*='opacity']": { opacity: "1 !important" },
  "& [style*='transform']:not([data-own-transform])": { transform: "none !important" },
};

/** Wraps every public marketing page (`/`, and `/about`, `/privacy`, `/terms`) in the same header and footer. */
export function MarketingLayout({ children }: { children: ReactNode }) {
  const { signedIn, primaryCta } = useMarketingCta();
  const [motionFailed, setMotionFailed] = useState(false);
  // Never settles on failure: LazyMotion has no error path, and the
  // content is shown by motionFailedSx instead.
  const loadFeatures = useCallback(
    () =>
      loadMotionFeatures().catch(() => {
        setMotionFailed(true);
        return new Promise<never>(() => {});
      }),
    [],
  );

  return (
    // clip, not hidden: hidden makes this box a scroll container, and the
    // sticky header would stick to it instead of the viewport.
    <LazyMotion features={loadFeatures} strict>
      <Box
        sx={{
          bgcolor: "background.default",
          minHeight: "100vh",
          overflowX: "clip",
          display: "flex",
          flexDirection: "column",
          ...(motionFailed && motionFailedSx),
        }}
      >
        <MarketingHeader signedIn={signedIn} primaryCta={primaryCta} />

        {/* flex: 1 so a page shorter than the viewport still keeps the
            footer at the bottom of the window instead of right under its content. */}
        <Box component="main" sx={{ flex: 1 }}>
          {children}
        </Box>

        <MarketingFooter signedIn={signedIn} />
      </Box>
    </LazyMotion>
  );
}

import { useLayoutEffect } from "react";
import { NavigationType, useLocation, useNavigationType } from "react-router-dom";

/**
 * Opens each new page at the top: the router keeps the old page's scroll
 * position. Back and forward (POP, as is the first load) are left to the
 * browser, which restores where the visitor was, and a hash to its section.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType === NavigationType.Pop || hash) return;
    // "instant" also overrides the marketing page's smooth scrolling.
    const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });
    toTop();
    // Again a frame later: a smooth scroll still running on the old page can
    // move the new one after the first call.
    const frame = requestAnimationFrame(toTop);
    return () => cancelAnimationFrame(frame);
    // Only the path: a new query, such as a cleared filter, isn't a new page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}

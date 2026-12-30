import { useLayoutEffect, useState } from "react";
import type { RefObject } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

// How much of the element has to be on screen before its entrance plays.
// One taller than the viewport would need to leave the screen entirely
// before 25% of its own height ever shows, so it gets a much smaller share
// instead — DESIGN.md's scroll-reveal rule.
const VISIBLE_RATIO = 0.25;
const TALL_VISIBLE_RATIO = 0.1;

/**
 * Whether an element's one entrance may play: false until the first time
 * it scrolls into view, then true for good. An element that's already on
 * screen when it mounts, or already scrolled past (a `#section` deep
 * link), is revealed at once, and so is everything under reduced motion.
 */
export function useReveal(ref: RefObject<Element | null>, visibleRatio = VISIBLE_RATIO) {
  const reducedMotion = usePrefersReducedMotion();
  const [played, setPlayed] = useState(false);

  useLayoutEffect(() => {
    // Nothing to play, so nothing to observe either.
    if (reducedMotion) return;
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      setPlayed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlayed(true);
        observer.disconnect(); // never replays
      },
      { threshold: rect.height > window.innerHeight ? TALL_VISIBLE_RATIO : visibleRatio },
    );
    observer.observe(el);
    return () => observer.disconnect();
    // Runs once per mount; a reducedMotion flip mid-session is handled by
    // the return value below, not by re-running this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { revealed: reducedMotion || played, reducedMotion };
}

import { motion } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { fadeRise, withReducedMotion } from "../../theme/motion";

// How much of the visual has to be on screen before its entrance plays.
// A visual taller than the viewport would need to leave the screen
// entirely before 25% of its own height ever shows, so it gets a much
// smaller share instead — DESIGN.md's scroll-reveal rule.
const VISIBLE_RATIO = 0.25;
const TALL_VISIBLE_RATIO = 0.1;

interface ScrollRevealProps {
  /** One product visual. */
  children: ReactNode;
}

/**
 * Plays a product visual's entrance (`fadeRise` through
 * `withReducedMotion`) once, the first time it scrolls into view, and
 * never again. The visual is always in the DOM at full opacity to a
 * screen reader — only the sighted, animated `opacity`/`transform` are
 * gated — and an instance that's already on screen (or already scrolled
 * past, e.g. a `#section` deep link) shows at once rather than waiting
 * for an intersection event that would otherwise never come.
 */
export function ScrollReveal({ children }: ScrollRevealProps) {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [played, setPlayed] = useState(false);

  useLayoutEffect(() => {
    // Nothing to play, so nothing to observe either.
    if (reducedMotion) return;
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    // Any part already on screen, or the whole thing already above it
    // (scrolled past before this ran) — either way there's no entrance
    // left to play.
    if (rect.top < window.innerHeight) {
      setPlayed(true);
      return;
    }

    const ratio = rect.height > window.innerHeight ? TALL_VISIBLE_RATIO : VISIBLE_RATIO;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlayed(true);
        observer.disconnect(); // never replays
      },
      { threshold: ratio },
    );
    observer.observe(el);
    return () => observer.disconnect();
    // Runs once per mount; a reducedMotion flip mid-session is handled by
    // the `animate` expression below, not by re-running this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={reducedMotion || played ? "visible" : "hidden"}
      variants={withReducedMotion(fadeRise, reducedMotion)}
    >
      {children}
    </motion.div>
  );
}

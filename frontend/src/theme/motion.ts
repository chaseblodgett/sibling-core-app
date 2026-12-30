import type { Variants } from "framer-motion";

export const motionDuration = {
  fast: 0.12,
  base: 0.2,
  slow: 0.36,
  // A number counting up to its value (the hero vignette's expense total
  // and its per-sibling shares).
  count: 0.8,
};

// Seconds from the marketing hero vignette's loop start to each beat it
// scripts. The vignette is the Motion section's second sanctioned
// exception to "nothing loops" (after the skeleton shimmer) — this is
// its one timeline, not a pattern to reuse for other loops.
export const vignetteTimeline = {
  avatarPop: 1.5,
  expense: 4,
  activity: 7.5,
  end: 12,
};

// Seconds, for the marketing page's group chat: the gap between messages
// as they arrive, then, from the moment the chat turns into the list, when
// the kept messages set off, how far apart they go, and when each one
// starts to fade, with its row following just behind so that their words
// barely overlap.
export const chatTimeline = {
  arrivalGap: 0.24,
  depart: 0.08,
  stagger: 0.06,
  land: 0.32,
  row: 0.36,
};

export const motionEase = {
  out: [0.4, 0, 0.2, 1] as const,
  spring: {
    type: "spring" as const,
    stiffness: 300,
    damping: 30,
  },
};

export const fadeRise: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionDuration.base,
      ease: motionEase.out,
    },
  },
};

// Pure opacity, no `y` translate — unlike fadeRise, this never changes an
// element's box size/position mid-transition, so swapping route content
// under it can't introduce layout shift.
export const routeFade: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: motionDuration.base,
      ease: motionEase.out,
    },
  },
};

export const scaleIn: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.96,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: motionDuration.base,
      ease: motionEase.out,
    },
  },
};

// Draws attention to something already visible (the hero vignette's avatar,
// just before that person's task is checked off) rather than an entrance —
// unlike fadeRise/scaleIn, it never changes opacity, just a quick scale
// pulse up and back. States are named rest/active, not hidden/visible,
// because the element is on screen the whole time; withReducedMotion's
// fallback branch (any key other than "hidden"/"visible") gives both a
// steady opacity: 1 rather than making "rest" invisible. Switching
// `animate` from "rest" to "active" plays the pulse once; switching back
// to "rest" re-arms it for the next replay.
export const pop: Variants = {
  rest: {
    scale: 1,
  },
  active: {
    scale: [1, 1.15, 1],
    transition: {
      duration: motionDuration.slow,
      ease: motionEase.out,
    },
  },
};

// A bar growing out of its zero baseline. It slides rather than scales, so
// its rounded end keeps its shape; the parent clips it at the baseline.
export const growFromBaseline: Variants = {
  hidden: {
    x: "-100%",
  },
  visible: {
    x: 0,
    transition: {
      duration: motionDuration.count,
      ease: motionEase.out,
    },
  },
};

export const staggerChildren: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const listItem: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionDuration.fast,
      ease: motionEase.out,
    },
  },
};

/**
 * CSS transitions on the shared easing, for `sx`. Each property gets its
 * duration and, optionally, a delay, in seconds. Under reduced motion there
 * is no transition at all, including any the component came with.
 */
export function cssTransition(properties: Record<string, [seconds: number, delay?: number]>) {
  const ease = `cubic-bezier(${motionEase.out.join(", ")})`;
  return {
    transition: "none",
    "@media (prefers-reduced-motion: no-preference)": {
      transition: Object.entries(properties)
        .map(([property, [seconds, delay = 0]]) => `${property} ${seconds}s ${ease} ${delay}s`)
        .join(", "),
    },
  };
}

/** Returns a variant object where animations are stripped to opacity-only transitions when reduced is true. */
export function withReducedMotion(
  variants: Variants,
  reduced: boolean
): Variants {
  if (!reduced) {
    return variants;
  }

  const reducedVariants: Variants = {};

  for (const [key, value] of Object.entries(variants)) {
    if (typeof value === "object" && value !== null) {
      const variantObj = value as Record<string, any>;
      if (key === "hidden") {
        reducedVariants[key] = {
          opacity: 0,
        };
      } else if (key === "visible") {
        reducedVariants[key] = {
          opacity: 1,
          transition: {
            duration: 0,
          },
        };
      } else {
        // For other variant keys, preserve the original structure but strip animations
        reducedVariants[key] = {
          opacity: variantObj.opacity ?? 1,
        };
      }
    }
  }

  return reducedVariants;
}

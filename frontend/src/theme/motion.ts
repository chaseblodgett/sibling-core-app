import type { Variants } from "framer-motion";

export const motionDuration = {
  fast: 0.12,
  base: 0.2,
  slow: 0.36,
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

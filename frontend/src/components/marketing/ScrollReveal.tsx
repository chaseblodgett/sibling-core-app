import { motion } from "framer-motion";
import { useRef } from "react";
import type { ReactNode } from "react";
import { fadeRise, withReducedMotion } from "../../theme/motion";
import { useReveal } from "./useReveal";

interface ScrollRevealProps {
  /** One product visual. */
  children: ReactNode;
}

/** Plays a product visual's entrance once, the first time it scrolls into view. */
export function ScrollReveal({ children }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { revealed, reducedMotion } = useReveal(ref);

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={revealed ? "visible" : "hidden"}
      variants={withReducedMotion(fadeRise, reducedMotion)}
    >
      {children}
    </motion.div>
  );
}

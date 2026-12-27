import { useEffect, useState } from "react";

// Detects the OS/browser prefers-reduced-motion setting and updates if the user
// toggles it in DevTools or OS settings while the page is open (no reload needed).
export function usePrefersReducedMotion(): boolean {
  // Read synchronously on first render (a lazy initializer runs during
  // render, before paint) rather than in an effect (which runs after
  // paint) — otherwise a reduced-motion user sees one real painted frame
  // of motion before the state corrects itself on the next render.
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return prefersReducedMotion;
}

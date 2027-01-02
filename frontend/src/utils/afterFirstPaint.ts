/**
 * Resolves once the page's first content is on screen, for code that
 * shouldn't compete with it. There's nothing else to wait for, so on a page
 * that has already painted it resolves straight away.
 */
export function afterFirstPaint() {
  return new Promise<void>((resolve) => {
    // A browser that doesn't report its paints: two frames is close enough.
    if (!window.PerformanceObserver?.supportedEntryTypes?.includes("paint")) {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      return;
    }
    // Not a plain requestAnimationFrame: its callbacks run before the frame
    // they're for reaches the screen, sometimes by a few frames.
    const observer = new PerformanceObserver((list) => {
      if (list.getEntriesByName("first-contentful-paint").length === 0) return;
      observer.disconnect();
      resolve();
    });
    observer.observe({ type: "paint", buffered: true });
  });
}

// A page that never paints still has to load the rest of itself.
const LIMIT_MS = 2000;

/**
 * Resolves once the page's first content is on screen, for code that
 * shouldn't compete with it. There's nothing else to wait for, so on a page
 * that has already painted it resolves straight away. It gives up waiting
 * after 2s, because a background tab, or a crawler that only builds the DOM,
 * may never report a paint.
 */
export function afterFirstPaint() {
  return new Promise<void>((resolve) => {
    let observer: PerformanceObserver | undefined;
    let frame = 0;
    const done = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer?.disconnect();
      resolve();
    };
    const timer = setTimeout(done, LIMIT_MS);

    // A browser that doesn't report its paints: two frames is close enough.
    if (!window.PerformanceObserver?.supportedEntryTypes?.includes("paint")) {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(done);
      });
      return;
    }
    // Not a plain requestAnimationFrame: its callbacks run before the frame
    // they're for reaches the screen, sometimes by a few frames.
    observer = new PerformanceObserver((list) => {
      if (list.getEntriesByName("first-contentful-paint").length > 0) done();
    });
    observer.observe({ type: "paint", buffered: true });
  });
}

/** Runs `work` once the browser is idle, and returns a function that cancels
 * it. Safari has no requestIdleCallback; a one-second timeout stands in, late
 * enough that the current page's own requests go first. */
export function whenIdle(work: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(work);
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(work, 1000);
  return () => window.clearTimeout(id);
}

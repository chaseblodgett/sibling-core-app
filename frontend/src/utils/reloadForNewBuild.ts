const KEY = "caretree-chunk-reload";
const GAP_MS = 60_000;

/** A page's code, or its shell's, that didn't download. Only lazyRoute
 * (appRoutes.ts) makes these, which is what limits the reload to them. */
export class RouteChunkError extends Error {}

/**
 * Reloads to pick up a new build, when a page's code won't load because a
 * redeploy has most likely replaced it while this tab was open.
 *
 * The rule: reload only for code the visitor is waiting on, and never while
 * they're offline. RouteErrorBoundary calls this when it catches a
 * RouteChunkError, so the page that failed is the one being opened. Preloads
 * swallow their own failures, and the marketing extras (the hero preview, the
 * sections, the animation code, the lazy visuals) have their own fallbacks;
 * a reload for any of those would wipe a page someone is reading or a form
 * they're filling in. Offline, it would swap the page for the browser's own
 * error screen.
 *
 * It never loops: at most one reload a minute, and one for any given failure
 * of any given build. This chunk's own URL, hash included, stands for the
 * build, because the error can't always tell failures apart: Chrome's and
 * Firefox's messages name the file, Safari's is the same for every file, so
 * there it's one reload per build. Code that's missing for good is tried
 * once, and then the boundary's own Reload button is what's left.
 *
 * Returns whether the page is reloading.
 */
export function reloadForNewBuild(error: RouteChunkError) {
  if (!navigator.onLine) return false;
  const failure = `${import.meta.url} ${error.message}`;
  try {
    const last: { at: number; errors: string[] } = JSON.parse(sessionStorage.getItem(KEY) ?? "null") ?? { at: 0, errors: [] };
    if (Date.now() - last.at < GAP_MS || last.errors.includes(failure)) return false;
    sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), errors: [...last.errors, failure] }));
  } catch {
    return false; // no usable storage, no way to guard against a loop
  }
  window.location.reload();
  return true;
}

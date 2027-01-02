const SRC = "https://accounts.google.com/gsi/client";

let pending: Promise<void> | null = null;

// Injects Google's Identity Services script the first time it's asked for
// and hands every later caller the same promise, so StrictMode's double
// mount and moving between /login and /signup add one tag, not several.
// A failed load clears the cache and removes its tag so a later mount
// can try again.
export function loadGoogleIdentity(): Promise<void> {
  if (pending) return pending;

  pending = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      pending = null;
      script.remove();
      reject(new Error("Google Identity script failed to load"));
    };
    document.head.appendChild(script);
  });
  return pending;
}

/** Resolves once a load already under way has finished or failed, or at once
 * if there isn't one. Never starts one itself. */
export function googleIdentitySettled(): Promise<void> {
  return pending?.catch(() => {}) ?? Promise.resolve();
}

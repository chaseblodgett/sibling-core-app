import { useEffect } from "react";
import { preloadForPath } from "../appRoutes";
import { googleIdentitySettled } from "../utils/loadGoogleIdentity";
import { whenIdle } from "../utils/whenIdle";

// GoogleSignInButton gives up on its script after the same wait.
const GOOGLE_LIMIT_MS = 5000;

/**
 * Fetches the app's code from a page that leads into it (/login, /signup),
 * so signing in doesn't wait on a download. Everything that page needs goes
 * first: its own files, then Google's script, which the button is waiting
 * for. A failed fetch is ignored, and tried again when the app opens.
 */
export function useWarmApp(pathname: string) {
  useEffect(() => {
    let active = true;
    let cancelIdle = () => {};
    const pageLoaded = new Promise<unknown>((resolve) => {
      if (document.readyState === "complete") resolve(null);
      else window.addEventListener("load", resolve, { once: true });
    });
    const googleLimit = new Promise((resolve) => setTimeout(resolve, GOOGLE_LIMIT_MS));

    Promise.all([pageLoaded, Promise.race([googleIdentitySettled(), googleLimit])]).then(() => {
      if (active) cancelIdle = whenIdle(() => preloadForPath(pathname));
    });
    return () => {
      active = false;
      cancelIdle();
    };
  }, [pathname]);
}

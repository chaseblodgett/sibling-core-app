import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { preloadForPath } from "../appRoutes";
import { useAuth } from "../context/AuthContext";
import { useNotify } from "../context/NotificationContext";

// Shared so every caller's loading label can't drift from the others.
export const DEMO_LOADING_LABEL = "Setting up your sample family…";

// A button that spins up a demo account, drops the user straight into the
// app, and surfaces a plain-spoken toast if the backend call fails.
export function useStartDemo() {
  const { startDemo } = useAuth();
  const navigate = useNavigate();
  const notify = useNotify();
  const [loading, setLoading] = useState(false);

  // After the visitor leaves the page, the response is ignored, so it can't
  // pull them into the demo. Don't abort the request instead: that stops the
  // server partway through creating the demo family, and leaves rows its
  // cleanup may never find. A finished demo is removed after 24 hours.
  //
  // A layout effect, because a plain effect's cleanup can run a moment after
  // the next page is on screen.
  const onPage = useRef(false);
  useLayoutEffect(() => {
    onPage.current = true;
    return () => {
      onPage.current = false;
    };
  }, []);

  const start = useCallback(async () => {
    setLoading(true);
    preloadForPath("/app");
    try {
      // A push, not a replace: this hook is called directly from pages
      // (the marketing hero, /login) rather than from an intermediate
      // route, so replacing would clobber the caller's own history entry
      // — back-button-from-/app would skip right past it. A push keeps
      // "back" landing on wherever the demo button was clicked.
      const started = await startDemo(
        () => onPage.current,
        () => navigate("/app"),
      );
      // `loading` stays true once it has started: this page is still on
      // screen until the app's code has downloaded.
      if (!started) {
        // Someone is already signed in, perhaps from another tab. A full
        // load, because this tab hasn't read that session yet.
        if (onPage.current) window.location.assign("/app");
        setLoading(false);
      }
    } catch {
      if (onPage.current) notify("That didn't load. Try again.", "error");
      setLoading(false);
    }
  }, [startDemo, navigate, notify]);

  return { start, loading };
}

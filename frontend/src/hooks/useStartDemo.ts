import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNotify } from "../context/NotificationContext";

// Shared by the marketing hero and the login page — both just need a
// button that spins up a demo account, drops the user straight into the
// app, and surfaces a plain-spoken toast if the backend call fails.
export function useStartDemo() {
  const { startDemo } = useAuth();
  const navigate = useNavigate();
  const notify = useNotify();
  const [loading, setLoading] = useState(false);

  const start = useCallback(async () => {
    setLoading(true);
    try {
      await startDemo();
      // A push, not a replace: this hook is called directly from pages
      // (the marketing hero, /login) rather than from an intermediate
      // route, so replacing would clobber the caller's own history entry
      // — back-button-from-/app would skip right past it. A push keeps
      // "back" landing on wherever the demo button was clicked.
      navigate("/app");
    } catch {
      notify("That didn't load. Try again.", "error");
    } finally {
      setLoading(false);
    }
  }, [startDemo, navigate, notify]);

  return { start, loading };
}

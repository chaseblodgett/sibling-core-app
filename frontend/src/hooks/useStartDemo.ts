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
      navigate("/app", { replace: true });
    } catch {
      notify("That didn't load. Try again.", "error");
    } finally {
      setLoading(false);
    }
  }, [startDemo, navigate, notify]);

  return { start, loading };
}

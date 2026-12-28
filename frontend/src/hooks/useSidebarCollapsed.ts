import { useCallback, useState } from "react";

const STORAGE_KEY = "caretree-sidebar-collapsed";

function initialCollapsed(): boolean {
  // Same storage guard as context/ThemeModeContext.tsx's initialMode():
  // localStorage access can throw outright (blocked site data, some
  // private-browsing modes), not just return null.
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

/** Persists the desktop sidebar's expanded/collapsed-rail state across sessions. */
export function useSidebarCollapsed(): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState<boolean>(initialCollapsed);

  const toggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Storage unavailable — toggle still works for this session, just doesn't persist.
      }
      return next;
    });
  }, []);

  return [collapsed, toggle];
}

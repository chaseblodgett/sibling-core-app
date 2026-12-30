import { useEffect } from "react";

/** Sets the browser tab title for pages outside Layout's own nav-driven title effect. Without a title, resets to plain "Caretree". */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · Caretree` : "Caretree";
  }, [title]);
}

import { useEffect } from "react";

/** Sets the browser tab title for pages outside Layout's own nav-driven title effect. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Caretree`;
  }, [title]);
}

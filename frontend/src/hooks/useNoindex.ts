import { useEffect } from "react";

/**
 * Adds `<meta name="robots" content="noindex">` while the page is mounted
 * (the forgot and reset password pages). Its own hook rather than a
 * useDocumentMeta option, so `/` doesn't load it.
 */
export function useNoindex() {
  useEffect(() => {
    // Only remove what this hook added; a robots tag that was already there stays.
    if (document.head.querySelector('meta[name="robots"]')) return;
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
}

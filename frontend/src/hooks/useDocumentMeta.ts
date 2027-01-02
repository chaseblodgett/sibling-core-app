import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// The static tags in index.html this hook rewrites. It edits them in place
// instead of rendering React 19 <title>/<meta>, which would add a second copy
// next to the static ones crawlers read. A tag that's missing is skipped.
const TAGS = {
  description: 'meta[name="description"]',
  canonical: 'link[rel="canonical"]',
  ogUrl: 'meta[property="og:url"]',
  ogTitle: 'meta[property="og:title"]',
  ogDescription: 'meta[property="og:description"]',
  twitterTitle: 'meta[name="twitter:title"]',
  twitterDescription: 'meta[name="twitter:description"]',
} as const;

type Tag = keyof typeof TAGS;

function attrFor(tag: Tag) {
  return tag === "canonical" ? "href" : "content";
}

function readTag(tag: Tag) {
  return document.head.querySelector(TAGS[tag])?.getAttribute(attrFor(tag)) ?? null;
}

function writeTag(tag: Tag, value: string | null) {
  if (value === null) return;
  document.head.querySelector(TAGS[tag])?.setAttribute(attrFor(tag), value);
}

// index.html's own values (the `/` copy), captured before any page changes
// them, so cleanup can put back the site-wide defaults for app routes.
const DEFAULTS = Object.fromEntries(
  (Object.keys(TAGS) as Tag[]).map((tag) => [tag, readTag(tag)]),
) as Record<Tag, string | null>;

interface DocumentMeta {
  /** Shown as "<title> · Caretree". Without one, the tab reads plain "Caretree" and og/twitter keep the site-wide title. */
  title?: string;
  /** Without one, the site-wide description from index.html stays. */
  description?: string;
  /** Adds `<meta name="robots" content="noindex">` while the page is mounted. */
  noindex?: boolean;
}

/**
 * Sets the tab title, description, canonical URL, and og/twitter title and
 * description for pages outside Layout's own nav-driven title effect. The
 * canonical and og:url are VITE_SITE_URL plus the current path, lowercase and
 * without a trailing slash. Strings come from docs/MARKETING_COPY.md §11.
 */
export function useDocumentMeta({ title, description, noindex }: DocumentMeta = {}) {
  const { pathname } = useLocation();

  useEffect(() => {
    const fullTitle = title ? `${title} · Caretree` : null;
    // The router also matches /about/ and /About, so the canonical names one
    // spelling whichever was visited.
    const url = `${import.meta.env.VITE_SITE_URL}${pathname.replace(/\/+$/, "").toLowerCase() || "/"}`;

    document.title = fullTitle ?? "Caretree";
    writeTag("description", description ?? DEFAULTS.description);
    writeTag("canonical", url);
    writeTag("ogUrl", url);
    writeTag("ogTitle", fullTitle ?? DEFAULTS.ogTitle);
    writeTag("ogDescription", description ?? DEFAULTS.ogDescription);
    writeTag("twitterTitle", fullTitle ?? DEFAULTS.twitterTitle);
    writeTag("twitterDescription", description ?? DEFAULTS.twitterDescription);

    return () => {
      for (const tag of Object.keys(TAGS) as Tag[]) writeTag(tag, DEFAULTS[tag]);
    };
  }, [title, description, pathname]);

  useEffect(() => {
    if (!noindex) return;
    // Only remove what this hook added; a robots tag that was already there stays.
    if (document.head.querySelector('meta[name="robots"]')) return;
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [noindex]);
}

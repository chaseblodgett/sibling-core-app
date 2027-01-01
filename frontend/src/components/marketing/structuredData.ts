import { HOME_DESCRIPTION } from "./marketingMeta";
import { GITHUB_URL, LINKEDIN_URL } from "./siteLinks";

/**
 * Serializes schema.org data for a `<script type="application/ld+json">`.
 * Every `<` is written as `\u003c`, so a string can't close the script tag
 * early.
 */
export function toJsonLd(schema: object): string {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}

/** SoftwareApplication structured data for `/`. No ratings or reviews. */
export function softwareApplicationJsonLd(): string {
  return toJsonLd({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Caretree",
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web",
    url: `${import.meta.env.VITE_SITE_URL}/`,
    description: HOME_DESCRIPTION,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: {
      "@type": "Person",
      name: "Chase Blodgett",
      url: GITHUB_URL,
      sameAs: [GITHUB_URL, LINKEDIN_URL],
    },
  });
}

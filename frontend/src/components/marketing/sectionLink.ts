import { Link as RouterLink } from "react-router-dom";

/**
 * A section link's target depends on where it's rendered: on the page that
 * owns the anchor, a plain `#id` href keeps the browser's own smooth scroll;
 * anywhere else it has to route home first. Spread the result onto any MUI
 * component that accepts a `component` prop, such as `Button` or `Link`.
 */
export function sectionLinkProps(id: string, onHome: boolean) {
  return onHome ? { href: `#${id}` } : { component: RouterLink, to: `/#${id}` };
}

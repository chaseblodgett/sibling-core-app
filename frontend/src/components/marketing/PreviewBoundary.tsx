import { Component } from "react";
import type { ReactNode } from "react";

interface PreviewBoundaryProps {
  /** Shown in place of `children` if it throws while rendering, for good. */
  fallback: ReactNode;
  children: ReactNode;
}

/**
 * If a lazy-loaded product visual fails to load or to render, its empty
 * frame stays and the rest of the page is unaffected. A class, because
 * React has no hook-based equivalent. Shared by the hero's vignette
 * (`MarketingHero.tsx`) and every other lazy visual (`LazyVisual.tsx`).
 */
export class PreviewBoundary extends Component<PreviewBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

import { useEffect, useState } from "react";

/**
 * How long to keep looking for a step's anchor before giving up and
 * showing the callout unanchored (centered) instead of hanging forever.
 *
 * Deliberately longer than the "~2s" the plan suggested: a step change
 * both navigates and waits for the page to render, and the route
 * transition in Layout.tsx is an `AnimatePresence mode="wait"` fade
 * (~200ms of exit before the new page even mounts) followed by that
 * page's own API fetch. 2s left no margin for a slow first request on a
 * cold backend; 3s still fails fast enough that a genuinely missing
 * anchor doesn't feel like a hang.
 */
const TARGET_TIMEOUT_MS = 3000;

/** Viewport-relative box of a tour anchor, in CSS pixels. */
export interface TourRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export type TourTarget =
  /** Still looking for the anchor (or not looking yet). */
  | { status: "waiting"; rect: null }
  /** Anchor found and measured. */
  | { status: "anchored"; rect: TourRect }
  /** Gave up — render the callout centered, with no spotlight. */
  | { status: "unanchored"; rect: null };

const WAITING: TourTarget = { status: "waiting", rect: null };
const UNANCHORED: TourTarget = { status: "unanchored", rect: null };

function sameRect(a: TourRect, b: TourRect): boolean {
  return (
    Math.abs(a.top - b.top) < 0.5 &&
    Math.abs(a.left - b.left) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  );
}

function readRect(el: Element): TourRect {
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

/**
 * Brings the anchor into view before measuring it. Three cases, because
 * one rule doesn't cover them all:
 *
 * - A target taller than the viewport (the emergency card is a full
 *   printable page) can't be centered — centering would push its title
 *   off the top — so scroll its *top* edge near the top instead.
 * - A target off-screen (or tucked under the chrome) scrolls just far
 *   enough to clear the margin, rather than always re-centering, so a
 *   target that's already comfortably visible doesn't jump.
 */
function scrollTargetIntoView(el: Element, reduced: boolean) {
  const r = el.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const margin = 120;

  let delta = 0;
  if (r.height > viewportHeight - margin * 2) {
    delta = r.top - margin;
  } else if (r.top < margin) {
    delta = r.top - margin;
  } else if (r.bottom > viewportHeight - margin) {
    delta = Math.min(r.top - margin, r.bottom - (viewportHeight - margin));
  }

  if (Math.abs(delta) > 4) {
    window.scrollBy({ top: delta, behavior: reduced ? "auto" : "smooth" });
  }
}

/**
 * Finds, scrolls to, and keeps measuring a `data-tour` anchor.
 *
 * `active` is the caller's "we're on the right route now, start looking"
 * gate — DemoTour flips it on only once `location.pathname` matches the
 * step's route, so this never measures the previous page's DOM.
 *
 * A zero-sized match counts as *not found*: `display: none` elements
 * (the desktop Sidebar at mobile widths, which still renders its
 * `data-tour="command-palette"` row into the DOM) measure 0x0, and
 * spotlighting a 0x0 box would dim the whole screen with an invisible
 * hole. Those fall through to the timeout and the unanchored callout,
 * which still reads fine.
 */
export function useTourTarget(target: string | null, active: boolean, reduced: boolean): TourTarget {
  const [state, setState] = useState<TourTarget>(WAITING);

  useEffect(() => {
    if (!active || !target) {
      setState(WAITING);
      return;
    }

    setState(WAITING);

    let cancelled = false;
    let frame = 0;
    let detach = () => {};
    // Last rect this effect published. A closure variable rather than
    // the hook's own state: the effect is the only thing that produces
    // rects, so it can remember what it last emitted without depending
    // on (and therefore restarting on) its own output.
    let published: TourRect | null = null;
    const deadline = performance.now() + TARGET_TIMEOUT_MS;
    const selector = `[data-tour="${target}"]`;

    function measure(el: Element) {
      if (cancelled) return;
      // The anchor can go away under us while a step is up — the page
      // stays interactive, so a list can re-render and drop the row we
      // latched onto. A detached (or hidden) node measures 0x0, which
      // as a spotlight would be a dimmed screen with a pinhole in the
      // corner; fall back to the unanchored callout instead.
      if (!el.isConnected) {
        setState(UNANCHORED);
        return;
      }
      const next = readRect(el);
      if (next.width === 0 && next.height === 0) {
        setState(UNANCHORED);
        return;
      }
      // Scroll/resize fire in bursts; skip the re-render when the box
      // hasn't actually moved.
      if (published && sameRect(published, next)) return;
      published = next;
      setState({ status: "anchored", rect: next });
    }

    function attach(el: Element) {
      scrollTargetIntoView(el, reduced);
      measure(el);

      const onReflow = () => measure(el);
      window.addEventListener("resize", onReflow);
      // Capture phase so scrolling inside any scrollable ancestor (not
      // just the window) also re-measures.
      window.addEventListener("scroll", onReflow, true);
      const observer = new ResizeObserver(onReflow);
      observer.observe(el);

      detach = () => {
        window.removeEventListener("resize", onReflow);
        window.removeEventListener("scroll", onReflow, true);
        observer.disconnect();
      };
    }

    function poll() {
      if (cancelled) return;
      const found = document.querySelector(selector);
      if (found) {
        const r = found.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          attach(found);
          return;
        }
      }
      if (performance.now() >= deadline) {
        setState(UNANCHORED);
        return;
      }
      frame = requestAnimationFrame(poll);
    }

    poll();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      detach();
    };
  }, [target, active, reduced]);

  return state;
}

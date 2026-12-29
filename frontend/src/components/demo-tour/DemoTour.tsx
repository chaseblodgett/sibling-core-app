import { Box, Button, Stack, Typography, useTheme } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useThemeMode } from "../../context/ThemeModeContext";
import { useFamilyRoster } from "../../hooks/useFamilyRoster";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { elevationShadow, glassSurfaceSx } from "../../theme/elevation";
import { scaleIn, withReducedMotion } from "../../theme/motion";
import { TOUR_STEP_COUNT, tourSteps } from "./tourSteps";
import { useTourTarget, type TourRect } from "./useTourTarget";

// Same `caretree-<thing>` convention (and the same throw-safe access) as
// context/ThemeModeContext.tsx and hooks/useSidebarCollapsed.ts.
const STORAGE_KEY = "caretree-demo-tour-seen";

function hasSeenTour(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    // Storage blocked — show the tour this session rather than suppress
    // it; the worst case is a returning visitor seeing it twice.
    return false;
  }
}

function markTourSeen() {
  try {
    localStorage.setItem(STORAGE_KEY, "true");
  } catch {
    // Can't persist — the tour still ends for this session.
  }
}

/** Space between the spotlight edge and the callout, and from the viewport edge. */
const CALLOUT_GAP = 14;
const VIEWPORT_MARGIN = 16;
/** How far the spotlight ring sits outside the target's own box. */
const SPOTLIGHT_PADDING = 8;

interface Size {
  width: number;
  height: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

/**
 * Where to put the callout relative to the spotlighted box.
 *
 * Tries below → above → right → left, then falls back to pinning it to
 * the bottom of the viewport. The fallback matters more than it sounds:
 * the emergency-card anchor is an entire printable page, taller than the
 * viewport and (at narrow widths) wider than the room beside it, so
 * there is genuinely nowhere "next to" it to stand.
 */
function placeCallout(rect: TourRect | null, size: Size, viewport: Size): { top: number; left: number } {
  const maxLeft = viewport.width - size.width - VIEWPORT_MARGIN;
  const maxTop = viewport.height - size.height - VIEWPORT_MARGIN;

  if (!rect) {
    return {
      top: clamp((viewport.height - size.height) / 2, VIEWPORT_MARGIN, maxTop),
      left: clamp((viewport.width - size.width) / 2, VIEWPORT_MARGIN, maxLeft),
    };
  }

  const centeredLeft = clamp(rect.left + rect.width / 2 - size.width / 2, VIEWPORT_MARGIN, maxLeft);
  const centeredTop = clamp(rect.top + rect.height / 2 - size.height / 2, VIEWPORT_MARGIN, maxTop);

  const below = rect.top + rect.height + SPOTLIGHT_PADDING + CALLOUT_GAP;
  if (below + size.height <= viewport.height - VIEWPORT_MARGIN) {
    return { top: below, left: centeredLeft };
  }

  const above = rect.top - SPOTLIGHT_PADDING - CALLOUT_GAP - size.height;
  if (above >= VIEWPORT_MARGIN) {
    return { top: above, left: centeredLeft };
  }

  const toRight = rect.left + rect.width + SPOTLIGHT_PADDING + CALLOUT_GAP;
  if (toRight + size.width <= viewport.width - VIEWPORT_MARGIN) {
    return { top: centeredTop, left: toRight };
  }

  const toLeft = rect.left - SPOTLIGHT_PADDING - CALLOUT_GAP - size.width;
  if (toLeft >= VIEWPORT_MARGIN) {
    return { top: centeredTop, left: toLeft };
  }

  return { top: Math.max(VIEWPORT_MARGIN, maxTop), left: centeredLeft };
}

/**
 * The guided tour shown once to a visitor exploring the sample family.
 *
 * Split in two on purpose: this outer component is the gate, and
 * `TourRunner` holds every hook the tour needs — including
 * `useFamilyRoster`, which fans out one request per family. Doing the
 * gating here means an ordinary (non-demo) signed-in user never mounts
 * that hook at all, so the tour costs them nothing.
 */
export function DemoTour() {
  const { user } = useAuth();
  // Read storage once per mount, not on every render: once the tour
  // finishes it writes the flag, and re-reading it would unmount the
  // tour mid-exit-animation.
  const [eligible] = useState(() => !hasSeenTour());
  const [done, setDone] = useState(false);

  if (!user?.is_demo || !eligible || done) return null;

  return <TourRunner onDone={() => setDone(true)} />;
}

function TourRunner({ onDone }: { onDone: () => void }) {
  const theme = useTheme();
  const { mode } = useThemeMode();
  const navigate = useNavigate();
  const location = useLocation();
  const reduced = usePrefersReducedMotion();
  const { parentsByFamily, loading: rosterLoading } = useFamilyRoster();

  const [stepIndex, setStepIndex] = useState(0);
  const [closing, setClosing] = useState(false);
  const step = tourSteps[stepIndex];
  const isLastStep = stepIndex === TOUR_STEP_COUNT - 1;

  // --- Step 4's route, resolved from live data -----------------------
  // The emergency card lives at /parents/:id/card, so the step can't name
  // its own route. Take the first parent of the first family that has
  // one; for the demo seed that's the single seeded parent.
  const emergencyParentId = useMemo(() => {
    for (const parents of parentsByFamily.values()) {
      if (parents.length > 0) return parents[0].id;
    }
    return null;
  }, [parentsByFamily]);

  const route = step.route ?? (emergencyParentId ? `/parents/${emergencyParentId}/card` : null);
  // Roster finished loading and there's genuinely no parent anywhere —
  // shouldn't happen for a seeded demo account, but a broken step 4 is a
  // worse outcome than a 4-step tour.
  const routeUnresolvable = step.route === null && !rosterLoading && emergencyParentId === null;

  const finish = useCallback(() => {
    markTourSeen();
    setClosing(true);
  }, []);

  useEffect(() => {
    if (!routeUnresolvable) return;
    if (isLastStep) {
      finish();
      return;
    }
    setStepIndex((index) => index + 1);
  }, [routeUnresolvable, isLastStep, finish]);

  // --- Navigate, then wait for the anchor ----------------------------
  // Keyed off the step rather than the current pathname: the tour drives
  // its own route changes, but if the visitor clicks a nav link while a
  // step is up (the page stays interactive by design) it shouldn't drag
  // them back — only a step change moves the route.
  const navigatedForStep = useRef(-1);
  useEffect(() => {
    if (closing || route === null) return;
    if (navigatedForStep.current === stepIndex) return;
    navigatedForStep.current = stepIndex;
    if (location.pathname !== route) navigate(route);
  }, [closing, route, stepIndex, location.pathname, navigate]);

  // Only start looking for the anchor once the route change has actually
  // landed — otherwise the first poll would run against the outgoing
  // page's DOM.
  const onRoute = route !== null && location.pathname === route;
  const targetState = useTourTarget(closing ? null : step.target, onRoute, reduced);
  const rect = targetState.rect;
  const showing = !closing && targetState.status !== "waiting";

  // --- Geometry ------------------------------------------------------
  const [viewport, setViewport] = useState<Size>(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));

  useEffect(() => {
    const onResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const calloutWidth = Math.min(360, viewport.width - VIEWPORT_MARGIN * 2);
  const calloutRef = useRef<HTMLDivElement | null>(null);
  const [calloutHeight, setCalloutHeight] = useState(200);

  // Callback ref that ignores detaches. The callout is keyed by step, so
  // across a step change AnimatePresence holds the outgoing one mounted
  // while the incoming one mounts: React attaches the new node first and
  // only detaches the old one when its exit animation ends — with a
  // plain useRef that trailing detach would null out a ref that already
  // points at the live callout.
  const attachCallout = useCallback((el: HTMLDivElement | null) => {
    if (el) calloutRef.current = el;
  }, []);

  // offsetHeight, not getBoundingClientRect: the callout is mid-`scaleIn`
  // when this first runs, and a rect would report the scaled-down size.
  useLayoutEffect(() => {
    const el = calloutRef.current;
    if (!el) return;
    const next = el.offsetHeight;
    setCalloutHeight((prev) => (Math.abs(prev - next) < 0.5 ? prev : next));
    // The three things that change the callout's height: which step's
    // copy is in it, whether it's mounted at all, and how wide it is
    // (narrower = more wrapped lines).
  }, [stepIndex, showing, calloutWidth]);

  const { top: calloutTop, left: calloutLeft } = placeCallout(
    rect,
    { width: calloutWidth, height: calloutHeight },
    viewport,
  );

  // --- Focus & keyboard ----------------------------------------------
  // Land the visitor somewhere sensible on each step. preventScroll
  // because useTourTarget has usually just scrolled the anchor into view
  // and the browser's own focus scroll would undo that.
  useEffect(() => {
    if (!showing) return;
    calloutRef.current?.focus({ preventScroll: true });
  }, [showing, stepIndex]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      // An open MUI overlay owns Escape first — the command palette, the
      // shortcuts sheet, or (on step 2, which invites exactly this) the
      // real status dropdown, whose Menu is a Modal too. Closing that
      // shouldn't also end the tour.
      if (document.querySelector(".MuiModal-root, [role='dialog']")) return;
      event.preventDefault();
      finish();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finish]);

  function goBack() {
    setStepIndex((index) => Math.max(0, index - 1));
  }

  function goNext() {
    if (isLastStep) {
      finish();
      return;
    }
    setStepIndex((index) => index + 1);
  }

  const scrim = mode === "dark" ? "rgba(0,0,0,0.62)" : "rgba(32,23,12,0.45)";
  const spotlightZ = theme.zIndex.modal - 2;

  return (
    <AnimatePresence
      onExitComplete={() => {
        // Fires on every step change too (the callout is keyed by step),
        // so only the real teardown should unmount the tour.
        if (closing) onDone();
      }}
    >
      {showing && rect && (
        <motion.div
          key="spotlight"
          className="no-print"
          aria-hidden="true"
          variants={withReducedMotion(scaleIn, reduced)}
          initial="hidden"
          animate="visible"
          exit="hidden"
          style={{
            position: "fixed",
            top: rect.top - SPOTLIGHT_PADDING,
            left: rect.left - SPOTLIGHT_PADDING,
            width: rect.width + SPOTLIGHT_PADDING * 2,
            height: rect.height + SPOTLIGHT_PADDING * 2,
            borderRadius: 14,
            // The whole trick: a transparent box whose enormous shadow
            // spread dims everything *except* itself. No Modal, no
            // Backdrop, nothing that eats clicks — with pointerEvents
            // none, the page (and the highlighted control itself) stays
            // genuinely usable underneath.
            boxShadow: `0 0 0 2px ${theme.palette.primary.main}, 0 0 0 9999px ${scrim}`,
            pointerEvents: "none",
            zIndex: spotlightZ,
          }}
        />
      )}

      {showing && (
        <motion.div
          // Keyed by step so each step's callout gets its own
          // scaleIn/exit pass rather than silently swapping text.
          key={`callout-${stepIndex}`}
          ref={attachCallout}
          className="no-print"
          role="region"
          aria-label={`Guided tour, step ${stepIndex + 1} of ${TOUR_STEP_COUNT}`}
          tabIndex={-1}
          variants={withReducedMotion(scaleIn, reduced)}
          initial="hidden"
          animate="visible"
          exit="hidden"
          style={{
            position: "fixed",
            top: calloutTop,
            left: calloutLeft,
            width: calloutWidth,
            zIndex: spotlightZ + 1,
            outline: "none",
            pointerEvents: "auto",
          }}
        >
          <Box
            sx={{
              ...glassSurfaceSx(mode),
              borderRadius: 2,
              boxShadow: elevationShadow(mode, 2),
              p: 2,
            }}
          >
            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
              <Typography variant="overline" sx={{ color: "text.secondary", lineHeight: 1 }}>
                {stepIndex + 1} of {TOUR_STEP_COUNT}
              </Typography>
              <Button size="small" variant="text" onClick={finish} sx={{ color: "text.secondary", mr: -0.5 }}>
                Skip tour
              </Button>
            </Stack>

            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {step.title}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
              {step.body}
            </Typography>

            <Stack direction="row" sx={{ gap: 1, justifyContent: "flex-end", mt: 2 }}>
              <Button size="small" onClick={goBack} disabled={stepIndex === 0}>
                Back
              </Button>
              <Button size="small" variant="contained" onClick={goNext}>
                {isLastStep ? "Done exploring" : "Next"}
              </Button>
            </Stack>
          </Box>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

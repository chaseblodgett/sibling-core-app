import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, SyntheticEvent } from "react";
import { motionDuration, vignetteTimeline } from "../../theme/motion";

const { avatarPop, expense, activity, end } = vignetteTimeline;

// The loop in order, and how long each step is held. Daniel's avatar pops
// just before his task is checked, so it's clear who did it.
const STEPS = [
  { name: "rest", ms: avatarPop * 1000 },
  { name: "avatarPop", ms: motionDuration.slow * 1000 },
  { name: "taskDone", ms: (expense - avatarPop - motionDuration.slow) * 1000 },
  { name: "expense", ms: (activity - expense) * 1000 },
  { name: "activity", ms: (end - activity) * 1000 },
] as const;

type VignetteStep = (typeof STEPS)[number]["name"];

const LAST_STEP = STEPS.length - 1;

// How much of the preview has to be on screen for it to play.
const MIN_VISIBLE_RATIO = 0.3;

/**
 * The hero preview's clock: which step it is on, and whether time is
 * passing. It knows nothing about what a step looks like. Spread
 * `frameProps` on the preview's root element.
 */
export function useVignetteLoop(reducedMotion: boolean) {
  const [stepIndex, setStepIndex] = useState(0);

  // Each reason to pause is its own flag, so clearing one can't cancel
  // another.
  const [pausedByVisitor, setPausedByVisitor] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardInside, setKeyboardInside] = useState(false);
  const [tabHidden, setTabHidden] = useState(document.hidden);
  // False until the observer reports, so a preview that starts below the
  // fold doesn't play unseen.
  const [onScreen, setOnScreen] = useState(false);
  const playing = !reducedMotion && !pausedByVisitor && !hovered && !keyboardInside && !tabHidden && onScreen;

  // A new step starts with its full time. This has to stay above the timer
  // effect, which reads the value when both run for the same change.
  const msLeft = useRef(0);
  useEffect(() => {
    msLeft.current = STEPS[stepIndex].ms;
  }, [stepIndex]);

  // Pausing clears the timer and banks the time it had left; playing
  // starts a new one with that time.
  useEffect(() => {
    if (!playing) return;
    const startedAt = performance.now();
    const timer = setTimeout(() => setStepIndex((stepIndex + 1) % STEPS.length), msLeft.current);
    return () => {
      clearTimeout(timer);
      msLeft.current -= performance.now() - startedAt;
    };
  }, [playing, stepIndex]);

  useEffect(() => {
    const update = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  const frameRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => setOnScreen(entries[entries.length - 1].intersectionRatio >= MIN_VISIBLE_RATIO),
      { threshold: MIN_VISIBLE_RATIO },
    );
    observer.observe(frameRef.current!);
    return () => observer.disconnect();
  }, []);

  // A mouse click focuses a checkbox too, but without :focus-visible, so it
  // doesn't leave the loop paused.
  const updateKeyboardInside = (event: SyntheticEvent<HTMLElement>) =>
    setKeyboardInside(event.currentTarget.querySelector(":focus-visible") !== null);

  // Reduced motion shows the finished state and never moves on from it.
  const shownIndex = reducedMotion ? LAST_STEP : stepIndex;

  // Pressing Play starts the loop at once, even with the pointer or the
  // keyboard focus still inside. Those pause it again when they next arrive.
  const togglePaused = () => {
    setPausedByVisitor(!pausedByVisitor);
    if (pausedByVisitor) {
      setHovered(false);
      setKeyboardInside(false);
    }
  };

  return {
    hasReached: (name: VignetteStep) => shownIndex >= STEPS.findIndex((step) => step.name === name),
    pausedByVisitor,
    togglePaused,
    frameProps: {
      ref: frameRef,
      // Touch also fires pointerenter, and would leave the loop paused.
      onPointerEnter: (event: PointerEvent) => setHovered(event.pointerType === "mouse"),
      onPointerLeave: () => setHovered(false),
      onFocus: updateKeyboardInside,
      // A key pressed after a click turns :focus-visible on with no new
      // focus. Not on the pause button: releasing the key that pressed Play
      // would pause the loop again.
      onKeyUp: (event: KeyboardEvent<HTMLElement>) => {
        if (!(event.target instanceof HTMLButtonElement)) updateKeyboardInside(event);
      },
      onBlur: () => setKeyboardInside(false),
    },
  };
}

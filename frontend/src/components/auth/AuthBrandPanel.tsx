import { Box, IconButton, Tooltip } from "@mui/material";
import { type SyntheticEvent, useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { PauseIcon, PlayIcon } from "../../theme/icons";
import { cssTransition, motionDuration } from "../../theme/motion";
import { Logo } from "../Logo";
import { GardenHills } from "../marketing/GardenHills";
import { ClayGlow, PreviewBackdrop } from "../marketing/HeroBackdrop";
import { visuallyHidden } from "../marketing/visuallyHidden";
import { AUTH_MOMENTS } from "./authMoments";

const MOMENT_MS = 7000;
// How far down GardenHills' 300px box the nearest visible hill starts at the
// panel's width (the tree's crown and the sage hill, about 60-100px).
const HILLS_SKY = 64;

/**
 * The left half of the auth pages from `md` up: the logo, one rotating
 * moment from `authMoments.ts`, and the marketing page's garden along the
 * bottom. Built from the marketing page's motion-free pieces only, so
 * /login and /signup never load framer-motion.
 */
export function AuthBrandPanel() {
  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);

  // Each reason to pause is its own flag, as in the hero preview, so
  // clearing one can't cancel another.
  const [pausedByVisitor, setPausedByVisitor] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardInside, setKeyboardInside] = useState(false);
  const [tabHidden, setTabHidden] = useState(document.hidden);
  const playing = !reducedMotion && !pausedByVisitor && !hovered && !keyboardInside && !tabHidden;

  // A fresh 7s for each moment, including one that resumes after a pause.
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % AUTH_MOMENTS.length), MOMENT_MS);
    return () => clearTimeout(timer);
  }, [playing, index]);

  useEffect(() => {
    const update = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  // A mouse click focuses the pause button too, but without :focus-visible,
  // so it doesn't leave the rotation paused.
  const updateKeyboardInside = (event: SyntheticEvent<HTMLElement>) =>
    setKeyboardInside(event.currentTarget.querySelector(":focus-visible") !== null);

  // Pressing Play moves on at once, even with the pointer or the keyboard
  // focus still inside. Those pause it again when they next arrive.
  const togglePaused = () => {
    setPausedByVisitor(!pausedByVisitor);
    if (pausedByVisitor) {
      setHovered(false);
      setKeyboardInside(false);
    }
  };

  // Reduced motion shows the first moment and never moves on from it.
  const shown = reducedMotion ? 0 : index;
  const pauseLabel = pausedByVisitor ? "Play moments" : "Pause moments";

  return (
    <Box
      // Touch also fires pointerenter, and would leave the rotation paused.
      onPointerEnter={(e) => setHovered(e.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      onFocus={updateKeyboardInside}
      // A key pressed after a click turns :focus-visible on with no new
      // focus. Not on the pause button: releasing the key that pressed Play
      // would pause the rotation again.
      onKeyUp={(e) => {
        if (!(e.target instanceof HTMLButtonElement)) updateKeyboardInside(e);
      }}
      onBlur={() => setKeyboardInside(false)}
      sx={{
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper",
        borderRight: 1,
        borderColor: "divider",
      }}
    >
      <ClayGlow />

      <Box sx={{ px: { md: 5, lg: 6 }, pt: 5 }}>
        <Box component={RouterLink} to="/" sx={{ display: "inline-flex", textDecoration: "none", borderRadius: 1 }}>
          <Logo size={32} />
        </Box>
      </Box>

      <Box component="p" sx={visuallyHidden}>
        Caretree gives your family one shared place for your parent&apos;s tasks, expenses and documents.
      </Box>

      {/* The hills' box starts with a band of open sky (HILLS_SKY); running
          into it centres the moment between the logo and the visible hills. */}
      <Box
        sx={{ flex: 1, display: "flex", alignItems: "center", px: { md: 5, lg: 6 }, py: 4, mb: `-${HILLS_SKY}px` }}
      >
        <Box sx={{ position: "relative", width: "100%" }}>
          <PreviewBackdrop />
          {/* Every moment sits in the same grid cell, so the block is as
              tall as the longest one and nothing moves when they change.
              The old one fades out before the new one fades in, so two
              lines never show through each other. */}
          <Box aria-hidden sx={{ display: "grid", maxWidth: 440 }}>
            {AUTH_MOMENTS.map((moment, i) => (
              <Box
                key={moment}
                component="p"
                sx={{
                  gridArea: "1 / 1",
                  m: 0,
                  fontFamily: "'Fraunces', 'Georgia', serif",
                  fontOpticalSizing: "auto",
                  fontWeight: 500,
                  fontSize: { md: 28, lg: 32 },
                  lineHeight: 1.3,
                  letterSpacing: "-0.01em",
                  color: "text.primary",
                  textWrap: "balance",
                  opacity: i === shown ? 1 : 0,
                  ...cssTransition({
                    opacity: i === shown ? [motionDuration.slow, motionDuration.slow] : [motionDuration.slow],
                  }),
                }}
              >
                {moment}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      <Box sx={{ position: "relative" }}>
        <GardenHills />
        {!reducedMotion && (
          <Tooltip title={pauseLabel}>
            <IconButton
              aria-label={pauseLabel}
              onClick={togglePaused}
              sx={{
                position: "absolute",
                left: { md: 32, lg: 40 },
                bottom: 16,
                width: 36,
                height: 36,
                color: "text.secondary",
                // Changing the icon under the pointer would otherwise count
                // as the pointer entering, and pause the rotation again.
                "& svg": { pointerEvents: "none" },
              }}
            >
              {pausedByVisitor ? <PlayIcon fontSize="small" /> : <PauseIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Box>
  );
}

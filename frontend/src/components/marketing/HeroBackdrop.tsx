import { Box } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import { darkColors, lightColors } from "../../theme/colors";

// Contour lines around the logo's trunk and three branches, like the grain
// around a fork in a piece of wood; the three lobes at the top are the
// branch tips. This is finished artwork: to change it, open the paths in a
// vector tool with the viewBox below. The origin is the preview's centre.
const CONTOURS = [
  "M12 -354c-11 4-18 37-22 57s2 42 2 63 2 43-2 63 -7 48-21 58 -40 9-58 3 -36-23-51-37 -29-31-44-45 -34-39-47-43 -31 8-28 18 27 32 42 47 32 27 46 43 28 31 40 48 20 37 29 56 16 39 25 58 20 38 26 58 10 41 12 61 -1 42-2 63 -2 42-3 63 1 42 3 63 2 50 7 63 20 25 26 17 8-41 12-62 7-41 9-62 2-42 2-63 -3-42-3-63 1-43 5-63 14-40 21-59 19-39 22-59 -3-42-5-62 -4-42-4-63 6-42 7-63 5-42 4-63 2-46-7-62 -33-37-43-33z",
  "M309 -206c-9-3-38 13-54 23s-37 26-47 38 -18 29-11 31 37-14 55-23 43-16 53-27 12-39 4-42z",
  "M-31 500c-4-10-18-39-23-59s-7-42-9-64 -3-42-3-63 0-43-1-64 1-43-2-64 -6-42-13-62 -18-39-27-58 -16-40-24-59 -14-41-24-60 -21-36-35-53 -30-29-45-45 -33-30-42-48 -17-48-9-60 38-18 56-15 37 22 53 36 27 34 44 47 39 32 54 29 31-26 38-44 1-43 1-64 -7-45-2-64 17-44 32-52 45-5 61 5 26 33 34 53 7 42 10 63 0 44 5 63 12 49 26 54 39-13 58-23 35-25 53-35 39-23 59-25 48 1 60 13 16 42 9 58 -32 28-50 38 -40 14-60 22 -41 14-60 23 -39 19-55 32 -31 30-42 47 -18 39-24 59 -11 42-14 63 -4 42-5 63 0 43-2 64 -5 42-8 63 -7 42-11 63 -6 43-12 63 -18 50-21 60",
  "M-80 500c-1-11-6-42-8-63s-3-43-4-64 0-43-1-64 0-43-2-64 -5-43-10-63 -16-39-25-59 -20-37-28-57 -13-40-21-60 -13-41-23-60 -24-35-38-51 -31-30-44-47 -28-34-33-53 -9-45-2-63 27-35 45-42 43-3 63 1 39 23 58 28 43 10 55 0 7-43 14-62 15-42 30-56 37-24 57-26 43 5 60 15 30 31 40 49 13 41 23 60 17 44 33 53 41 5 62 3 41-15 61-17 44-4 63 3 41 20 52 36 18 42 14 61 -19 38-34 52 -37 21-56 29 -41 14-61 21 -40 14-59 24 -37 23-50 38 -22 37-29 57 -11 41-15 62 -6 42-9 63 -5 43-8 64 -7 42-11 63 -8 41-12 62 -6 42-9 64 -6 52-8 63",
  "M-123 500c0-11-1-42-1-63s1-43 1-64 1-42 0-63 -2-43-6-63 -11-41-19-61 -21-36-30-55 -19-38-27-58 -11-41-19-60 -14-40-25-58 -26-34-39-50 -28-32-39-50 -21-37-26-57 -5-44-1-63 15-42 29-56 36-22 56-28 42-4 63-8 43-5 61-14 33-26 50-39 32-28 51-36 42-14 62-13 42 8 59 19 32 28 44 45 20 38 33 54 29 33 48 40 41 1 63 2 42-2 63 2 41 11 59 21 36 25 47 42 19 39 19 59 -8 43-19 60 -29 30-46 42 -37 21-56 30 -39 17-57 27 -39 20-54 34 -29 31-39 49 -17 39-23 59 -12 41-17 61 -9 41-13 62 -9 41-12 62 -7 42-10 63 -5 42-7 63 -5 52-6 63",
  "M-4 -500c-10 5-40 17-59 27s-36 25-55 36 -38 22-59 29 -43 6-64 10 -45 4-65 12 -41 18-55 34 -22 38-27 58 -7 44-6 66 4 43 10 64 18 40 29 59 28 34 40 52 26 35 35 55 16 40 24 61 13 41 22 61 22 38 32 58 22 38 29 58 11 42 14 64 2 44 1 65 -3 44-4 66 -4 54-5 65",
  "M59 -500c8 6 36 23 51 37s28 32 42 47 26 35 43 46 38 17 58 22 42 5 63 9 41 9 60 17 39 18 55 31 33 28 43 46 15 40 16 60 -4 43-12 62 -22 36-36 51 -33 26-51 37 -36 21-54 32 -37 21-53 34 -32 28-45 45 -23 35-32 54 -16 39-22 59 -11 40-16 61 -7 41-10 62 -5 42-8 63 -4 42-6 62 -7 53-8 63",
  "M-85 -500c-9 5-35 23-54 31s-39 15-60 19 -41 2-62 3 -43-2-63 2 -42 9-59 20 -32 29-41 46 -14 40-17 60 -3 42-2 63 2 42 6 62 7 42 14 61 16 39 27 57 25 33 37 50 26 34 36 52 17 38 25 57 14 40 22 59 18 38 28 56 22 36 30 55 14 40 18 60 3 42 2 63 -3 41-6 62 -8 52-10 62",
  "M138 -500c6 8 25 35 40 50s32 30 50 40 41 14 61 20 43 8 63 14 40 15 59 25 38 21 55 34 33 29 43 47 17 40 19 61 0 44-5 64 -14 41-25 59 -27 34-43 48 -35 25-53 37 -36 22-54 35 -35 25-50 40 -28 33-39 51 -20 38-27 58 -13 41-17 62 -7 43-9 64 -4 43-6 64 -4 43-8 64 -11 52-13 63",
  "M-383 -500c-9 6-38 22-54 36s-31 32-41 51 -19 40-24 61 -7 43-7 65 4 43 8 64 9 43 15 64 11 42 20 62 19 40 31 58 28 34 40 51 27 35 37 54 18 40 27 60 14 41 23 61 18 40 27 59 21 40 27 60 9 43 10 65 -3 43-6 65 -10 53-12 64",
  "M199 -500c8 7 32 29 50 39s40 15 60 21 42 9 62 16 39 15 58 25 37 21 54 34 35 25 48 42 23 36 29 55 8 42 8 63 -2 43-7 64 -11 41-21 60 -23 36-37 51 -32 28-50 40 -36 22-53 35 -35 24-51 38 -30 30-42 48 -21 37-28 57 -12 40-16 61 -5 42-7 64 -3 42-6 63 -7 42-11 63 -15 51-18 61",
  "M-481 -500c-6 9-26 34-38 52s-20 37-29 57 -15 40-20 61 -10 42-10 63 2 43 6 63 15 41 23 61 17 39 26 58 19 38 31 56 26 34 39 51 29 32 41 50 22 36 31 56 14 40 21 60 12 41 19 62 15 40 21 60 13 41 15 62 2 43 0 64 -7 53-8 64",
  "M316 -500c10 2 42 7 63 13s41 13 60 22 38 21 55 34 36 24 52 38 31 31 41 49 16 41 19 62 4 42 4 64 -2 43-5 64 -6 43-13 63 -15 41-26 59 -27 34-43 48 -35 24-53 36 -37 22-54 36 -34 27-47 43 -25 36-34 55 -13 41-17 62 -6 43-9 64 -5 43-9 64 -9 42-14 63 -17 51-20 61",
];

// A tile of fine noise, its alpha between about 0.5 and 1. Firefox and
// Safari don't dither gradients, so without it glows this faint show as
// rings; with it they read as paper.
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">' +
    '<filter id="grain" x="0" y="0" width="100%" height="100%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>' +
    '<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.1 0.2"/>' +
    '</filter><rect width="256" height="256" filter="url(#grain)"/></svg>',
)}")`;

// Light and dark are tuned by eye, not derived from each other: a dark
// ground needs a stronger glow, but shows thin lines sooner. The grain
// takes a quarter off the glows, so on screen they peak lower than this.
const TUNING = {
  light: { colors: lightColors, pine: 0.16, clay: 0.055, lines: 0.7 },
  dark: { colors: darkColors, pine: 0.17, clay: 0.065, lines: 0.5 },
};

// Painted at full strength and turned down with `opacity`: a gradient of
// very low alphas rounds each colour channel separately, and shows as faint
// pink and grey rings.
function glow(color: string, strength: number) {
  return {
    background: `radial-gradient(closest-side, ${color}, ${alpha(color, 0.4)} 50%, ${alpha(color, 0)})`,
    maskImage: GRAIN,
    opacity: strength,
  };
}

const layerSx = { position: "absolute", zIndex: -1, pointerEvents: "none" };

// Sits in the hero section's bottom left corner.
export function ClayGlow() {
  const theme = useTheme();
  const { colors, clay } = TUNING[theme.palette.mode];

  return (
    <Box
      aria-hidden
      sx={{
        ...layerSx,
        // Below md the preview covers it, bar a stray sliver at the edge.
        display: { xs: "none", md: "block" },
        left: "-20rem",
        bottom: 0,
        width: "56rem",
        height: "24rem",
        // The theme's one clay value goes by its semantic name.
        ...glow(colors.warning, clay),
      }}
    />
  );
}

// The pine glow and contour lines. Render it beside the preview, in a
// relatively positioned box of the same size: everything here is measured
// from that box, so it follows the preview's height.
export function PreviewBackdrop() {
  const theme = useTheme();
  const { colors, pine, lines } = TUNING[theme.palette.mode];

  return (
    <>
      <Box
        aria-hidden
        sx={{
          ...layerSx,
          // Reaches no further down than the hero's bottom padding, so it
          // runs out before the next section. At md it passes behind the
          // transparent header, which then shares the hero's ground.
          inset: { xs: "-4rem -23rem", md: "-6rem -23rem" },
          ...glow(colors.primary, pine),
        }}
      />
      <Box
        aria-hidden
        sx={{
          ...layerSx,
          // Below md too little shows around the preview to read as lines.
          display: { xs: "none", md: "block" },
          // The hero's top padding at md: the lines end where the header
          // begins. The mask leans right, away from the text.
          inset: "-4rem -75%",
          maskImage: "radial-gradient(35% 50% at 65% 50%, #000 50%, transparent)",
          opacity: lines,
        }}
      >
        <Box
          component="svg"
          viewBox="-700 -500 1400 1000"
          sx={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 1400,
            height: 1000,
            transform: "translate(-50%, -50%)",
            fill: "none",
            stroke: colors.hairlineStrong,
          }}
        >
          {CONTOURS.map((d) => (
            <path key={d} d={d} />
          ))}
        </Box>
      </Box>
    </>
  );
}

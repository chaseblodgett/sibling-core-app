import { createTheme } from "@mui/material/styles";
import type { Theme } from "@mui/material/styles";
import { darkColors, lightColors } from "./colors";
import type { ThemeColors } from "./colors";

// MUI theme built from DESIGN.md's design tokens (Caretree's own
// pine/clay system: a brightened pine-green primary, rectangular 10px
// buttons, 16px-rounded cards, a muted sky-blue reserved for inline
// links, and a warm clay accent used only for warnings/highlights —
// never the dominant color). Follow DESIGN.md for any new component or
// page — extend this theme file rather than hardcoding colors/spacing
// ad hoc.

// Display headings (h1/h2/h4 — the page-title tier) use Fraunces, a warm
// characterful serif, so the app's title moments carry some warmth; every
// other UI surface (body text, buttons, dense lists/tables) stays on
// Inter, which is built for legibility at small sizes. Both are self-hosted, see
// index.html and DESIGN.md.
const fontFamily =
  "'Inter', -apple-system, system-ui, 'Segoe UI', Helvetica, sans-serif";
const displayFontFamily = "'Fraunces', 'Georgia', serif";

// DESIGN.md `rounded` — buttons/inputs use md (rectangular, NOT pills);
// cards use lg; full is reserved for pill tabs/badges only.
const radius = {
  xs: 4,
  sm: 6,
  md: 10,
  lg: 16,
  xl: 20,
  full: 9999,
};

// Shared card corner radius (DESIGN.md `{rounded.lg}`) for pages that
// build their own Paper surfaces outside the theme's MuiPaper override.
export const cardRadius = radius.lg;

// DESIGN.md `{rounded.xl}` — the emergency card's own, larger radius.
export const emergencyCardRadius = radius.xl;

// `tabular-nums` so money and date figures don't jitter horizontally as
// their digits change — applied explicitly per-figure rather than
// globally, since it only matters where numbers update in place.
export const tabularNums = { fontVariantNumeric: "tabular-nums" } as const;

export function buildTheme(mode: "light" | "dark"): Theme {
  const colors: ThemeColors = mode === "dark" ? darkColors : lightColors;

  return createTheme({
    palette: {
      mode,
      primary: {
        main: colors.primary,
        dark: colors.primaryPressed,
        light: colors.primaryTint,
        contrastText: colors.onPrimary,
      },
      info: {
        main: colors.linkBlue,
        dark: colors.linkBluePressed,
      },
      success: {
        main: colors.success,
      },
      warning: {
        main: colors.warning,
      },
      error: {
        main: colors.error,
        // Text on a filled error button (destructive confirms). MUI's own
        // pick is white, only 3.31:1 on the dark theme's lighter red; the
        // primary button's text tone clears AA in both modes.
        contrastText: colors.onPrimary,
      },
      text: {
        primary: colors.ink,
        secondary: colors.slate,
        disabled: colors.muted,
      },
      background: {
        // Canvas/surface pairing — DESIGN.md's `{colors.surface}` /
        // `{colors.canvas}`, inverted in lightness between modes but
        // keeping the same warm (not cool-gray) undertone in both.
        default: colors.surface,
        paper: colors.canvas,
      },
      divider: colors.hairline,
    },
    shape: {
      borderRadius: radius.md,
    },
    typography: {
      fontFamily,
      // DESIGN.md `typography` tokens, mapped onto the closest MUI
      // variant. h1/h2/h4 are the page-title tier across the app (every
      // page header uses variant="h4"; the marketing page uses h1/h2) —
      // those three get the serif display face, with explicit optical
      // sizing since Fraunces is a variable font with an `opsz` axis.
      // Card/section titles (h6), stat numbers (h5), and everything else
      // stay on Inter for density and legibility.
      h1: {
        fontFamily: displayFontFamily,
        fontOpticalSizing: "auto",
        fontSize: 48,
        fontWeight: 600,
        lineHeight: 1.15,
        letterSpacing: "-0.5px",
      },
      h2: {
        fontFamily: displayFontFamily,
        fontOpticalSizing: "auto",
        fontSize: 36,
        fontWeight: 600,
        lineHeight: 1.2,
        letterSpacing: "-0.5px",
      },
      h3: { fontSize: 28, fontWeight: 600, lineHeight: 1.2, letterSpacing: 0 },
      h4: {
        fontFamily: displayFontFamily,
        fontOpticalSizing: "auto",
        fontSize: 30,
        fontWeight: 600,
        lineHeight: 1.25,
        letterSpacing: 0,
      },
      h5: { fontSize: 20, fontWeight: 600, lineHeight: 1.25, letterSpacing: "-0.1px" },
      h6: { fontSize: 18, fontWeight: 600, lineHeight: 1.35, letterSpacing: "-0.1px" },
      body1: { fontSize: 16, fontWeight: 400, lineHeight: 1.55, letterSpacing: 0 },
      body2: { fontSize: 14, fontWeight: 400, lineHeight: 1.5, letterSpacing: 0 },
      caption: { fontSize: 13, fontWeight: 400, lineHeight: 1.4, letterSpacing: 0 },
      button: {
        fontSize: 14,
        fontWeight: 500,
        lineHeight: 1.3,
        letterSpacing: 0,
        textTransform: "none", // DESIGN.md buttons are sentence case, never all-caps
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          // Also sets `html`'s own background (not just `body`'s, below):
          // index.html's pre-paint style colors both `html` and `body` off
          // the OS media query only, and on a page whose content doesn't
          // fill the viewport (e.g. Login/Signup), an uncovered `html`
          // would otherwise keep showing the OS-preference color even
          // after React mounts and the stored mode disagrees with it.
          ":root": { colorScheme: mode, backgroundColor: colors.surface },
          body: { backgroundColor: colors.surface, color: colors.ink },
          // Visible keyboard-focus ring everywhere, matching the brand
          // accent, instead of relying on each browser's own default.
          "*:focus-visible": {
            outline: `2px solid ${colors.primary}`,
            outlineOffset: 2,
          },
        },
      },
      MuiButtonBase: {
        defaultProps: { disableRipple: false },
        styleOverrides: {
          root: { "&.Mui-focusVisible": { outline: `2px solid ${colors.primary}`, outlineOffset: 2 } },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: ({ ownerState }) => ({
            borderRadius: radius.md,
            padding: "10px 18px",
            boxShadow: "none",
            transition: "background-color 120ms ease, border-color 120ms ease",
            ...(ownerState.variant === "contained" &&
              ownerState.color === "primary" && {
                backgroundColor: colors.primary,
                color: colors.onPrimary,
                "&:hover": { backgroundColor: colors.primaryPressed, boxShadow: "none" },
                "&:active": { backgroundColor: colors.primaryPressed },
                "&.Mui-disabled": { backgroundColor: colors.hairline, color: colors.muted },
              }),
          }),
          // button-secondary. An outlined color="error" button (Settings'
          // "Delete account") keeps MUI's error-coloured text and border.
          outlined: ({ ownerState }) =>
            ownerState.color === "error"
              ? { "&:hover": { borderColor: colors.error } }
              : {
                  borderColor: colors.hairlineStrong,
                  color: colors.ink,
                  "&:hover": { borderColor: colors.steel, backgroundColor: colors.surfaceSoft },
                },
          text: {
            color: colors.ink,
            borderRadius: radius.sm,
            padding: "8px 12px",
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: { transition: "background-color 120ms ease" },
        },
      },
      MuiTooltip: {
        defaultProps: { arrow: true, enterDelay: 400 },
        styleOverrides: {
          tooltip: {
            backgroundColor: colors.ink,
            color: colors.surface,
            fontSize: 12,
            fontWeight: 500,
            borderRadius: radius.sm,
          },
          arrow: { color: colors.ink },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: radius.md,
            backgroundColor: colors.canvas,
            "& .MuiOutlinedInput-notchedOutline": { borderColor: colors.hairlineStrong },
            "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: colors.steel },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: colors.primary,
              borderWidth: 2,
            },
            "&.Mui-error .MuiOutlinedInput-notchedOutline": { borderColor: colors.error },
          },
          input: { padding: "14px 12px" },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: { color: colors.slate, "&.Mui-focused": { color: colors.primary } },
        },
      },
      MuiFormHelperText: {
        styleOverrides: {
          root: { marginLeft: 2 },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { backgroundImage: "none" },
          rounded: { borderRadius: radius.lg },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: radius.md },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: colors.canvas,
            color: colors.ink,
            borderBottom: `1px solid ${colors.hairline}`,
          },
        },
      },
      MuiToolbar: {
        styleOverrides: {
          // DESIGN.md Top Navigation is a ~64px sticky bar.
          root: { minHeight: 64 },
        },
      },
      MuiLink: {
        styleOverrides: {
          // DESIGN.md reserves `{colors.primary}` (pine) for the dominant
          // CTA only; inline links use `{colors.link-blue}` — the two are
          // never mixed.
          root: { color: colors.linkBlue, fontWeight: 500 },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: radius.sm },
        },
      },
    },
  });
}

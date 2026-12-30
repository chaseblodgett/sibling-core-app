import { AppBar, Box, Button, Divider, GlobalStyles, IconButton, Toolbar, Tooltip, useMediaQuery, useScrollTrigger } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useEffect, useRef, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { elevationShadow, glassHeaderSx } from "../../theme/elevation";
import { CloseIcon, MenuIcon } from "../../theme/icons";
import { cssTransition, motionDuration } from "../../theme/motion";
import { Logo } from "../Logo";
import { sectionLinkProps } from "./sectionLink";
import type { MarketingCta } from "./useMarketingCta";

const NAV_LINKS = [
  { id: "features", label: "Features" },
  { id: "how-it-works", label: "How it works" },
  { id: "privacy", label: "Privacy" },
  { id: "faq", label: "FAQ" },
];

const MENU_ID = "marketing-menu";
const HEADER_HEIGHT = 64;
/** How much of the top of the screen the bar covers. */
export const HEADER_OFFSET = `calc(${HEADER_HEIGHT}px + env(safe-area-inset-top))`;

// Mounted with the header, so these apply on every marketing page. The
// padding keeps focused controls, as well as anchor targets, clear of the bar.
const scrollStyles = (
  <GlobalStyles
    styles={{
      html: {
        scrollPaddingTop: HEADER_OFFSET,
        "@media (prefers-reduced-motion: no-preference)": { scrollBehavior: "smooth" },
      },
    }}
  />
);

// The page gutter, widened where a landscape notch would cut into it.
const gutterSx = {
  pl: { xs: "max(16px, env(safe-area-inset-left))", sm: "max(24px, env(safe-area-inset-left))" },
  pr: { xs: "max(16px, env(safe-area-inset-right))", sm: "max(24px, env(safe-area-inset-right))" },
};

// The negative margin cancels the button's own padding, lining the label
// up with the logo while the hover fill still extends past the text.
const menuItemSx = {
  display: "flex",
  justifyContent: "flex-start",
  mx: -1.5,
  minHeight: 48,
  fontSize: 16,
  // Inside the row: the theme's outer ring would reach the screen edge.
  "&.Mui-focusVisible": { outlineOffset: -2 },
};

interface MarketingHeaderProps {
  signedIn: boolean;
  primaryCta: MarketingCta;
}

export function MarketingHeader({ signedIn, primaryCta }: MarketingHeaderProps) {
  const theme = useTheme();
  const { loading } = useAuth();
  const { pathname } = useLocation();
  const onHome = pathname === "/";
  const scrolled = useScrollTrigger({ disableHysteresis: true, threshold: 8 });
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Reset rather than only hide, so narrowing the window again doesn't
  // bring back a menu the visitor has forgotten about.
  if (isDesktop && menuOpen) setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    // All on the document, because focus may not be in the header: Safari
    // doesn't focus a clicked button, and a click on the page clears focus.
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    }
    // On a press outside, and when focus moves outside: the open panel could
    // otherwise cover the control that has it. The menu button is inside, so
    // pressing it is left to its own toggle.
    function closeIfOutside(event: Event) {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", closeIfOutside);
    document.addEventListener("pointerdown", closeIfOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", closeIfOutside);
      document.removeEventListener("pointerdown", closeIfOutside);
    };
  }, [menuOpen]);

  const menuLabel = menuOpen ? "Close menu" : "Open menu";
  // Holds the space until auth settles, so no label swaps in view. Never
  // "visible": that would show these through the closed panel.
  const authVisibility = loading ? "hidden" : undefined;

  return (
    <AppBar
      ref={headerRef}
      position="sticky"
      elevation={0}
      sx={{
        pt: "env(safe-area-inset-top)",
        // Always 1px, only its colour changes, so the bar never resizes.
        borderBottom: "1px solid transparent",
        backgroundColor: "transparent",
        ...(scrolled && glassHeaderSx(theme.palette.mode)),
        // Opaque to match the panel, which can't be glass itself: a
        // backdrop-filter nested in another one doesn't see the page.
        ...(menuOpen && { backgroundColor: "background.paper" }),
        ...cssTransition({
          "background-color": [motionDuration.base],
          "border-color": [motionDuration.base],
          "backdrop-filter": [motionDuration.base],
          "-webkit-backdrop-filter": [motionDuration.base],
        }),
      }}
    >
      {scrollStyles}
      {/* Dense for its single min-height: the regular variant's own
          breakpoint and landscape heights would override this one. */}
      <Toolbar
        variant="dense"
        sx={{
          ...gutterSx,
          // The border is the last pixel of HEADER_HEIGHT.
          minHeight: HEADER_HEIGHT - 1,
          maxWidth: 1200,
          width: "100%",
          mx: "auto",
          gap: 1,
          whiteSpace: "nowrap",
          // Cancels the page's scroll padding for the bar's own controls,
          // or focusing one would scroll the page up to clear the bar.
          "& a, & button": { scrollMarginTop: `calc(-1 * ${HEADER_OFFSET})` },
        }}
      >
        {onHome ? (
          <Logo size={28} />
        ) : (
          // No horizontal padding, only minHeight: padding on the sides
          // would shift the logo from where it sits on /.
          <Box
            component={RouterLink}
            to="/"
            aria-label="Caretree, home"
            sx={{ display: "inline-flex", alignItems: "center", minHeight: 44, color: "inherit", textDecoration: "none" }}
          >
            <Logo size={28} />
          </Box>
        )}
        <Box component="nav" aria-label="Main" sx={{ display: { xs: "none", md: "flex" }, gap: 0.5, ml: 3 }}>
          {NAV_LINKS.map((link) => (
            // MUI's 64px minimum is wider than "FAQ", which made the gaps uneven.
            <Button key={link.id} {...sectionLinkProps(link.id, onHome)} color="inherit" sx={{ minWidth: 40, minHeight: 36 }}>
              {link.label}
            </Button>
          ))}
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, ml: "auto" }}>
          {!signedIn && (
            <Button
              component={RouterLink}
              to="/login"
              color="inherit"
              sx={{ display: { xs: "none", md: "inline-flex" }, visibility: authVisibility, minHeight: 36 }}
            >
              Log in
            </Button>
          )}
          <Button
            component={RouterLink}
            to={primaryCta.to}
            variant="contained"
            sx={{
              visibility: authVisibility,
              // At 320px "Go to Dashboard" would push the menu button off
              // the screen.
              ...(signedIn && { "@media (max-width: 359.95px)": { px: 1 } }),
            }}
          >
            {primaryCta.label}
          </Button>
          {/* Not interactive: the tooltip sits over the open panel and
              would otherwise catch the pointer on its way to a link. */}
          <Tooltip title={menuLabel} disableInteractive>
            <IconButton
              ref={menuButtonRef}
              color="inherit"
              edge="end"
              aria-label={menuLabel}
              aria-expanded={menuOpen}
              aria-controls={MENU_ID}
              onClick={() => setMenuOpen((open) => !open)}
              sx={{ display: { md: "none" }, width: 44, height: 44 }}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>

      {/* Stays mounted while closed so aria-controls always resolves;
          visibility keeps its links out of the tab order. */}
      <Box
        component="nav"
        id={MENU_ID}
        aria-label="Main"
        sx={{
          ...gutterSx,
          display: { md: "none" },
          position: "absolute",
          top: "100%",
          left: 0,
          right: 0,
          py: 1,
          // Short landscape phones: scroll the panel, since a sticky
          // bar's overflow can't be reached by scrolling the page.
          maxHeight: `calc(100dvh - ${HEADER_OFFSET})`,
          overflowY: "auto",
          bgcolor: "background.paper",
          borderBottom: 1,
          borderColor: "divider",
          boxShadow: elevationShadow(theme.palette.mode, 2),
          opacity: menuOpen ? 1 : 0,
          visibility: menuOpen ? "visible" : "hidden",
          ...cssTransition({ opacity: [motionDuration.base], visibility: [motionDuration.base] }),
        }}
      >
        {NAV_LINKS.map((link) => (
          <Button
            key={link.id}
            {...sectionLinkProps(link.id, onHome)}
            color="inherit"
            onClick={() => setMenuOpen(false)}
            sx={menuItemSx}
          >
            {link.label}
          </Button>
        ))}
        {!signedIn && (
          <Box sx={{ visibility: authVisibility }}>
            <Divider sx={{ my: 1 }} />
            <Button component={RouterLink} to="/login" color="inherit" sx={menuItemSx}>
              Log in
            </Button>
          </Box>
        )}
      </Box>
    </AppBar>
  );
}

import { Box, Container } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import { Suspense, useEffect, useRef, useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { preloadAppPages } from "../appRoutes";
import { FamilyProvider } from "../context/FamilyContext";
import { QuickAddProvider, useQuickAdd } from "../context/QuickAddContext";
import { useGlobalShortcuts } from "../hooks/useGlobalShortcuts";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { routeFade, withReducedMotion } from "../theme/motion";
import { AnimatedOutlet } from "./AnimatedOutlet";
import { CommandPalette } from "./command-palette/CommandPalette";
import { ConvertDemoDialog } from "./ConvertDemoDialog";
import { CreateDialogs } from "./create/CreateDialogs";
import { DemoBanner } from "./DemoBanner";
import { DemoTour } from "./demo-tour/DemoTour";
import { Logo } from "./Logo";
import { MobileTabBar } from "./MobileTabBar";
import { RouteErrorBoundary } from "./RouteErrorBoundary";
import { RouteFallback } from "./RouteFallback";
import { Sidebar } from "./Sidebar";
import { allNavItems } from "./nav/navConfig";
import { ShortcutsSheet } from "./ShortcutsSheet";

export function Layout() {
  // Once the shell is up, fetch the other pages' code while the browser is
  // idle, so a nav click never waits on a download. Safari has no
  // requestIdleCallback; a one-second timeout stands in, late enough that
  // the current page's own requests go first.
  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(preloadAppPages);
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(preloadAppPages, 1000);
    return () => window.clearTimeout(id);
  }, []);

  return (
    // Only the app reads families, so the provider (and its fetch) lives
    // here rather than around every route, the marketing page included.
    <FamilyProvider>
      <QuickAddProvider>
        {/* Split out so useQuickAdd() (needed by useGlobalShortcuts below) can
            be called from inside QuickAddProvider's own subtree — Layout
            itself renders that provider, so it can't consume the context it
            is in the middle of creating. */}
        <LayoutShell />
      </QuickAddProvider>
    </FamilyProvider>
  );
}

function LayoutShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const reduced = usePrefersReducedMotion();
  const { openCreate } = useQuickAdd();

  // Keeps the browser tab readable with several Caretree tabs open,
  // instead of every authenticated page saying just "Caretree".
  useEffect(() => {
    const current = allNavItems.find((item) => item.to === location.pathname);
    document.title = current ? `${current.label} · Caretree` : "Caretree";
  }, [location.pathname]);

  // Owned here rather than inside Sidebar: the palette is a global overlay
  // (the sidebar's Search row opens it, as does the global ⌘K/`/`
  // shortcut), so it lives alongside CreateDialogs at the app-shell level.
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [convertDialogOpen, setConvertDialogOpen] = useState(false);

  // Sidebar's permanent Drawer renders its Paper `position: fixed; top: 0`
  // regardless of this flex layout, so it pins to the literal viewport
  // top rather than starting below DemoBanner. Measure the banner's
  // actual rendered height (0 when not a demo user, since DemoBanner
  // renders null) and feed it to Sidebar so its Paper starts below the
  // banner instead of fighting it for that strip. A ResizeObserver
  // (rather than a hardcoded height) keeps this correct if the banner's
  // text ever wraps to a second line at some width.
  const bannerBoxRef = useRef<HTMLDivElement>(null);
  const [bannerHeight, setBannerHeight] = useState(0);

  useEffect(() => {
    const el = bannerBoxRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setBannerHeight(entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useGlobalShortcuts({
    openCreate,
    navigate,
    onTogglePalette: () => setPaletteOpen((open) => !open),
    onOpenShortcuts: () => setShortcutsOpen(true),
  });

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Box ref={bannerBoxRef}>
        <DemoBanner onConvertClick={() => setConvertDialogOpen(true)} />
      </Box>
      <ConvertDemoDialog open={convertDialogOpen} onClose={() => setConvertDialogOpen(false)} />

      <Box sx={{ flexGrow: 1, display: "flex", minHeight: 0 }}>
        <Sidebar onOpenPalette={() => setPaletteOpen(true)} topOffset={bannerHeight} />

        <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <Box
            className="no-print"
            sx={{
              display: { xs: "flex", md: "none" },
              alignItems: "center",
              minHeight: 56,
              px: 2,
              pt: "env(safe-area-inset-top)",
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box component={RouterLink} to="/app" sx={{ display: "inline-flex", color: "inherit", textDecoration: "none" }}>
              <Logo variant="mark" size={24} />
            </Box>
          </Box>

          <Container
            component="main"
            sx={{
              flexGrow: 1,
              py: 4,
              pb: { xs: "calc(72px + env(safe-area-inset-bottom))", md: 4 },
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                variants={withReducedMotion(routeFade, reduced)}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                {/* Inside the keyed child, so a page still downloading, or
                    one that failed to, fills only the content area (the
                    sidebar and tab bar stay), and the old page can still
                    fade out. Keyed by path, so moving to another page
                    clears a failure. */}
                <RouteErrorBoundary key={location.pathname} variant="content">
                  <Suspense fallback={<RouteFallback variant="content" />}>
                    <AnimatedOutlet />
                  </Suspense>
                </RouteErrorBoundary>
              </motion.div>
            </AnimatePresence>
          </Container>

          <MobileTabBar />
        </Box>
      </Box>

      <CreateDialogs />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ShortcutsSheet open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      {/* Gates itself on `user?.is_demo` + its own localStorage flag and
          renders null otherwise, so it costs an ordinary signed-in user
          nothing. Mounted last: it's a viewport-fixed overlay that has
          to sit above the shell (but still below MUI's modals, so the
          command palette and the real controls it points at can open
          over it). */}
      <DemoTour />
    </Box>
  );
}

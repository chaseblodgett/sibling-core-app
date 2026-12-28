import { Box, Container } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { QuickAddProvider, useQuickAdd } from "../context/QuickAddContext";
import { useGlobalShortcuts } from "../hooks/useGlobalShortcuts";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { routeFade, withReducedMotion } from "../theme/motion";
import { AnimatedOutlet } from "./AnimatedOutlet";
import { CommandPalette } from "./command-palette/CommandPalette";
import { CreateDialogs } from "./create/CreateDialogs";
import { Logo } from "./Logo";
import { MobileTabBar } from "./MobileTabBar";
import { Sidebar } from "./Sidebar";
import { allNavItems } from "./nav/navConfig";
import { ShortcutsSheet } from "./ShortcutsSheet";

export function Layout() {
  return (
    <QuickAddProvider>
      {/* Split out so useQuickAdd() (needed by useGlobalShortcuts below) can
          be called from inside QuickAddProvider's own subtree — Layout
          itself renders that provider, so it can't consume the context it
          is in the middle of creating. */}
      <LayoutShell />
    </QuickAddProvider>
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

  useGlobalShortcuts({
    openCreate,
    navigate,
    onTogglePalette: () => setPaletteOpen((open) => !open),
    onOpenShortcuts: () => setShortcutsOpen(true),
  });

  return (
    <Box sx={{ minHeight: "100vh", display: "flex" }}>
      <Sidebar onOpenPalette={() => setPaletteOpen(true)} />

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
              <AnimatedOutlet />
            </motion.div>
          </AnimatePresence>
        </Container>

        <MobileTabBar />
      </Box>

      <CreateDialogs />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ShortcutsSheet open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </Box>
  );
}

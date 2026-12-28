import { Box, Container } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { QuickAddProvider } from "../context/QuickAddContext";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { routeFade, withReducedMotion } from "../theme/motion";
import { AnimatedOutlet } from "./AnimatedOutlet";
import { CommandPalette } from "./command-palette/CommandPalette";
import { CreateDialogs } from "./create/CreateDialogs";
import { Logo } from "./Logo";
import { MobileTabBar } from "./MobileTabBar";
import { Sidebar } from "./Sidebar";
import { allNavItems } from "./nav/navConfig";

export function Layout() {
  const location = useLocation();
  const reduced = usePrefersReducedMotion();
  // Owned here rather than inside Sidebar: the palette is a global overlay
  // (the sidebar's Search row opens it today, the global ⌘K shortcut will
  // too), so it lives alongside CreateDialogs at the app-shell level.
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Keeps the browser tab readable with several Caretree tabs open,
  // instead of every authenticated page saying just "Caretree".
  useEffect(() => {
    const current = allNavItems.find((item) => item.to === location.pathname);
    document.title = current ? `${current.label} · Caretree` : "Caretree";
  }, [location.pathname]);

  return (
    <QuickAddProvider>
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
      </Box>
    </QuickAddProvider>
  );
}

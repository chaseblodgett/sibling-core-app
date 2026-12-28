import AddIcon from "@mui/icons-material/Add";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import { Badge, Box, Chip, Divider, Drawer, IconButton, List, ListItemButton, Menu, Stack, Tooltip, Typography } from "@mui/material";
import { useState } from "react";
import type { MouseEvent } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useQuickAdd } from "../context/QuickAddContext";
import { useOverdueTaskCount } from "../hooks/useOverdueTaskCount";
import { useSidebarCollapsed } from "../hooks/useSidebarCollapsed";
import { QuickAddMenu } from "./create/QuickAddMenu";
import { Logo } from "./Logo";
import { SidebarUserMenu } from "./SidebarUserMenu";
import { navSections } from "./nav/navConfig";

export const SIDEBAR_WIDTH_EXPANDED = 240;
export const SIDEBAR_WIDTH_COLLAPSED = 72;

interface SidebarProps {
  // Optional until Task 7 builds the command palette: Layout.tsx will
  // then pass its palette's "open" setter down so this row actually
  // opens something. No-op for now if omitted.
  onOpenPalette?: () => void;
}

// Desktop (md+) app shell nav — DESIGN.md "Responsive nav". A permanent
// Drawer rather than a temporary/overlay one, since on desktop it's
// always part of the layout, not something that opens and closes.
export function Sidebar({ onOpenPalette }: SidebarProps = {}) {
  const location = useLocation();
  const [collapsed, toggleCollapsed] = useSidebarCollapsed();
  const overdueCount = useOverdueTaskCount();
  const { openCreate } = useQuickAdd();
  const [quickAddAnchor, setQuickAddAnchor] = useState<HTMLElement | null>(null);
  const quickAddOpen = Boolean(quickAddAnchor);
  const width = collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED;

  function handleQuickAddOpen(event: MouseEvent<HTMLElement>) {
    setQuickAddAnchor(event.currentTarget);
  }

  function handleQuickAddClose() {
    setQuickAddAnchor(null);
  }

  return (
    <Drawer
      variant="permanent"
      className="no-print"
      sx={{
        display: { xs: "none", md: "block" },
        width,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width,
          boxSizing: "border-box",
          overflowX: "hidden",
          display: "flex",
          flexDirection: "column",
          "@media (prefers-reduced-motion: no-preference)": {
            transition: (theme) => theme.transitions.create("width", { duration: 200 }),
          },
        },
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", px: collapsed ? 1.5 : 2, py: 2 }}
      >
        <Box
          component={RouterLink}
          to="/app"
          sx={{ display: "inline-flex", color: "inherit", textDecoration: "none" }}
          aria-label="Caretree, go to dashboard"
        >
          <Logo variant={collapsed ? "mark" : "full"} size={26} />
        </Box>
        {!collapsed && (
          <Tooltip title="Collapse sidebar">
            <IconButton size="small" aria-label="Collapse sidebar" onClick={toggleCollapsed}>
              <ChevronLeftIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Stack>

      {collapsed && (
        <Stack sx={{ alignItems: "center", pb: 1 }}>
          <Tooltip title="Expand sidebar">
            <IconButton size="small" aria-label="Expand sidebar" onClick={toggleCollapsed}>
              <ChevronRightIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      )}

      <Box sx={{ px: collapsed ? 1 : 2, pb: 1 }}>
        {/* Search / command palette row. onOpenPalette is wired up for
            real in Task 7 (Layout.tsx will pass its palette's open
            setter down) — until then this is a harmless no-op. */}
        <Tooltip title="Search">
          <span>
            <Box
              component="button"
              type="button"
              onClick={() => onOpenPalette?.()}
              aria-label="Search"
              sx={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: collapsed ? "center" : "flex-start",
                gap: 1,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: (theme) => `${theme.shape.borderRadius}px`,
                bgcolor: "transparent",
                color: "text.secondary",
                py: 1,
                px: collapsed ? 0 : 1.5,
                mb: 1,
                font: "inherit",
                cursor: "pointer",
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <SearchOutlinedIcon fontSize="small" />
              {!collapsed && (
                <>
                  <Typography variant="body2" sx={{ flexGrow: 1, textAlign: "left" }}>
                    Search
                  </Typography>
                  <Chip
                    label="⌘K"
                    size="small"
                    sx={{ height: 20, fontSize: 11, bgcolor: "action.selected", color: "text.secondary" }}
                  />
                </>
              )}
            </Box>
          </span>
        </Tooltip>

        <Tooltip title="Quick add">
          <span>
            <Box
              component="button"
              type="button"
              onClick={handleQuickAddOpen}
              aria-haspopup="menu"
              aria-expanded={quickAddOpen}
              aria-label="Quick add"
              sx={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: collapsed ? "center" : "flex-start",
                gap: 1,
                border: "1px dashed",
                borderColor: "divider",
                borderRadius: (theme) => `${theme.shape.borderRadius}px`,
                bgcolor: "transparent",
                color: "text.secondary",
                py: 1,
                px: collapsed ? 0 : 1.5,
                font: "inherit",
                cursor: "pointer",
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <AddIcon fontSize="small" />
              {!collapsed && <Typography variant="body2">New</Typography>}
            </Box>
          </span>
        </Tooltip>

        <Menu
          anchorEl={quickAddAnchor}
          open={quickAddOpen}
          onClose={handleQuickAddClose}
          anchorOrigin={{ vertical: "top", horizontal: collapsed ? "right" : "left" }}
          transformOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <QuickAddMenu
            onSelect={(kind) => {
              openCreate(kind, {});
              handleQuickAddClose();
            }}
          />
        </Menu>
      </Box>

      <Box component="nav" sx={{ flexGrow: 1, overflowY: "auto", px: collapsed ? 1 : 1.5 }}>
        {navSections.map((section, index) => (
          <Box key={section.label} sx={{ mb: 1 }}>
            {index > 0 && <Divider sx={{ my: 1 }} />}
            {!collapsed && (
              <Typography
                variant="caption"
                sx={{ display: "block", color: "text.secondary", px: 1.5, pt: 1, pb: 0.5, fontWeight: 600 }}
              >
                {section.label}
              </Typography>
            )}
            <List disablePadding>
              {section.items.map((item) => {
                const active = location.pathname === item.to;
                const Icon = item.icon;
                const badge = item.to === "/tasks" && overdueCount > 0 ? overdueCount : null;

                const button = (
                  <ListItemButton
                    component={RouterLink}
                    to={item.to}
                    selected={active}
                    aria-current={active ? "page" : undefined}
                    aria-label={item.label}
                    sx={{
                      borderRadius: 1.5,
                      mb: 0.25,
                      justifyContent: collapsed ? "center" : "flex-start",
                      gap: 1.5,
                      borderLeft: "4px solid",
                      borderLeftColor: active ? "primary.main" : "transparent",
                      bgcolor: active ? "primary.light" : "transparent",
                      "&:hover": { bgcolor: active ? "primary.light" : "action.hover" },
                      "&.Mui-selected:hover": { bgcolor: "primary.light" },
                    }}
                  >
                    <Badge
                      badgeContent={badge}
                      color="error"
                      invisible={!badge}
                      sx={{ "& .MuiBadge-badge": { right: collapsed ? -2 : "auto" } }}
                    >
                      <Icon fontSize="small" sx={{ color: active ? "primary.main" : "text.secondary" }} />
                    </Badge>
                    {!collapsed && (
                      <Typography
                        variant="body2"
                        sx={{ color: "text.primary", fontWeight: active ? 600 : 400 }}
                      >
                        {item.label}
                      </Typography>
                    )}
                  </ListItemButton>
                );

                return collapsed ? (
                  <Tooltip key={item.to} title={item.label} placement="right">
                    {button}
                  </Tooltip>
                ) : (
                  <Box key={item.to}>{button}</Box>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      <Divider />
      <SidebarUserMenu collapsed={collapsed} />
    </Drawer>
  );
}

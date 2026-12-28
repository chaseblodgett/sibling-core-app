import AddIcon from "@mui/icons-material/Add";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { Badge, Box, Divider, Drawer, IconButton, List, ListItemButton, Stack, Tooltip, Typography } from "@mui/material";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useOverdueTaskCount } from "../hooks/useOverdueTaskCount";
import { useSidebarCollapsed } from "../hooks/useSidebarCollapsed";
import { Logo } from "./Logo";
import { SidebarUserMenu } from "./SidebarUserMenu";
import { navSections } from "./nav/navConfig";

export const SIDEBAR_WIDTH_EXPANDED = 240;
export const SIDEBAR_WIDTH_COLLAPSED = 72;

// Desktop (md+) app shell nav — DESIGN.md "Responsive nav". A permanent
// Drawer rather than a temporary/overlay one, since on desktop it's
// always part of the layout, not something that opens and closes.
export function Sidebar() {
  const location = useLocation();
  const [collapsed, toggleCollapsed] = useSidebarCollapsed();
  const overdueCount = useOverdueTaskCount();
  const width = collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED;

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
        {/* Reserved for Phase 3b's global quick-add — intentionally inert
            for now, rather than faking a working control. A disabled
            control correctly drops out of the Tab order. */}
        <Tooltip title="Quick add is coming in a later phase">
          <span>
            <Box
              component="button"
              type="button"
              disabled
              aria-label="Quick add — coming in a later phase"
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
                color: "text.disabled",
                py: 1,
                px: collapsed ? 0 : 1.5,
                font: "inherit",
                cursor: "not-allowed",
              }}
            >
              <AddIcon fontSize="small" />
              {!collapsed && <Typography variant="body2">New</Typography>}
            </Box>
          </span>
        </Tooltip>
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

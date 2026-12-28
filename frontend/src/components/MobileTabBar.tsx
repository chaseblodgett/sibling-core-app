import AddIcon from "@mui/icons-material/Add";
import MoreHorizOutlinedIcon from "@mui/icons-material/MoreHorizOutlined";
import { Badge, BottomNavigation, BottomNavigationAction, Fab, Menu, Paper, Tooltip } from "@mui/material";
import { useState } from "react";
import type { MouseEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuickAdd } from "../context/QuickAddContext";
import { useOverdueTaskCount } from "../hooks/useOverdueTaskCount";
import { QuickAddMenu } from "./create/QuickAddMenu";
import { MoreSheet } from "./MoreSheet";
import { mobileTabs } from "./nav/navConfig";

const MORE_VALUE = "__more__";

// Mobile (below md) app shell nav — DESIGN.md "Responsive nav". Fully
// replaces the old hamburger Drawer: the 4 most-visited destinations here,
// everything else behind "More" (components/MoreSheet.tsx).
export function MobileTabBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const overdueCount = useOverdueTaskCount();
  const [moreOpen, setMoreOpen] = useState(false);
  const { openCreate } = useQuickAdd();
  const [quickAddAnchor, setQuickAddAnchor] = useState<HTMLElement | null>(null);
  const quickAddOpen = Boolean(quickAddAnchor);

  function handleQuickAddOpen(event: MouseEvent<HTMLElement>) {
    setQuickAddAnchor(event.currentTarget);
  }

  function handleQuickAddClose() {
    setQuickAddAnchor(null);
  }

  const currentValue = mobileTabs.some((tab) => tab.to === location.pathname) ? location.pathname : MORE_VALUE;

  return (
    <>
      <Paper
        className="no-print"
        elevation={0}
        sx={{
          display: { xs: "block", md: "none" },
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          borderTop: "1px solid",
          borderColor: "divider",
          zIndex: (theme) => theme.zIndex.appBar,
          pb: "env(safe-area-inset-bottom)",
        }}
      >
        <BottomNavigation
          value={currentValue}
          onChange={(_event, newValue: string) => {
            if (newValue === MORE_VALUE) {
              setMoreOpen(true);
            } else {
              navigate(newValue);
            }
          }}
          sx={{ bgcolor: "background.paper" }}
        >
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const badge = item.to === "/tasks" && overdueCount > 0 ? overdueCount : null;
            return (
              <BottomNavigationAction
                key={item.to}
                label={item.label}
                value={item.to}
                icon={
                  <Badge badgeContent={badge} color="error" invisible={!badge}>
                    <Icon />
                  </Badge>
                }
              />
            );
          })}
          <BottomNavigationAction label="More" value={MORE_VALUE} icon={<MoreHorizOutlinedIcon />} />
        </BottomNavigation>
      </Paper>

      {/* Global quick-add — same four create dialogs as the sidebar's
          "+ New" menu (components/Sidebar.tsx), anchored to the FAB
          instead. No ⌘K hint here: mobile has no keyboard-shortcut
          audience. */}
      <Tooltip title="Quick add">
        <span>
          <Fab
            aria-label="Quick add"
            aria-haspopup="menu"
            aria-expanded={quickAddOpen}
            className="no-print"
            onClick={handleQuickAddOpen}
            sx={{
              display: { xs: "flex", md: "none" },
              position: "fixed",
              right: 16,
              bottom: "calc(72px + env(safe-area-inset-bottom))",
              zIndex: (theme) => theme.zIndex.appBar,
            }}
          >
            <AddIcon />
          </Fab>
        </span>
      </Tooltip>

      <Menu
        anchorEl={quickAddAnchor}
        open={quickAddOpen}
        onClose={handleQuickAddClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <QuickAddMenu
          onSelect={(kind) => {
            openCreate(kind, {});
            handleQuickAddClose();
          }}
        />
      </Menu>

      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  );
}

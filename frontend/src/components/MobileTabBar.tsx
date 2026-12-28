import AddIcon from "@mui/icons-material/Add";
import MoreHorizOutlinedIcon from "@mui/icons-material/MoreHorizOutlined";
import { Badge, BottomNavigation, BottomNavigationAction, Fab, Paper, Tooltip } from "@mui/material";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useOverdueTaskCount } from "../hooks/useOverdueTaskCount";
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

      {/* Reserved for Phase 3b's global quick-add, same inert-placeholder
          treatment as the sidebar's "+ New" slot (components/Sidebar.tsx) —
          intentionally disabled rather than faking a working control. */}
      <Tooltip title="Quick add is coming in a later phase">
        <span>
          <Fab
            disabled
            aria-label="Quick add — coming in a later phase"
            className="no-print"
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

      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  );
}

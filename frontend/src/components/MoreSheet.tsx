import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { Avatar, Box, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useThemeMode } from "../context/ThemeModeContext";
import { onTone, userColor } from "../utils/familyColor";
import { initials } from "../utils/name";
import { moreItems } from "./nav/navConfig";

interface MoreSheetProps {
  open: boolean;
  onClose: () => void;
}

// The mobile overflow sheet — DESIGN.md "Responsive nav". Holds every
// destination that didn't fit in MobileTabBar.tsx's 4 tabs, plus the
// theme toggle and Log out: mobile's only home for those two now that
// the top bar's standalone buttons are gone (mirrors what
// SidebarUserMenu.tsx does on desktop).
export function MoreSheet({ open, onClose }: MoreSheetProps) {
  const { user, logout } = useAuth();
  const { mode, toggleMode } = useThemeMode();
  const theme = useTheme();
  const navigate = useNavigate();

  if (!user) return null;

  const fullName = `${user.first_name} ${user.last_name}`.trim();
  const color = userColor(user, theme.palette.mode);

  function go(to: string) {
    onClose();
    navigate(to);
  }

  function handleLogout() {
    onClose();
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      className="no-print"
      slotProps={{ paper: { sx: { borderTopLeftRadius: 16, borderTopRightRadius: 16, pb: "env(safe-area-inset-bottom)" } } }}
    >
      <Box role="presentation" sx={{ pt: 2 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", px: 2.5, pb: 1.5 }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: color.border, color: onTone(theme.palette.mode) }}>{initials(fullName)}</Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {fullName}
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {user.email}
            </Typography>
          </Box>
        </Stack>
        <Divider />
        <List>
          {moreItems.map((item) => {
            const Icon = item.icon;
            return (
              <ListItemButton key={item.to} onClick={() => go(item.to)}>
                <ListItemIcon>
                  <Icon />
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            );
          })}
        </List>
        <Divider />
        <List>
          <ListItemButton onClick={toggleMode}>
            <ListItemIcon>{mode === "dark" ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}</ListItemIcon>
            <ListItemText primary={mode === "dark" ? "Switch to light theme" : "Switch to dark theme"} />
          </ListItemButton>
          <ListItemButton onClick={handleLogout}>
            <ListItemIcon>
              <LogoutOutlinedIcon />
            </ListItemIcon>
            <ListItemText primary="Log out" />
          </ListItemButton>
        </List>
      </Box>
    </Drawer>
  );
}

import MenuIcon from "@mui/icons-material/Menu";
import {
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Toolbar,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Link as RouterLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Logo } from "./Logo";
import { ThemeToggleButton } from "./ThemeToggleButton";

const navItems = [
  { label: "Dashboard", to: "/app" },
  { label: "Family", to: "/family" },
  { label: "Parents", to: "/parents" },
  { label: "Tasks", to: "/tasks" },
  { label: "Calendar", to: "/calendar" },
  { label: "Expenses", to: "/expenses" },
  { label: "Documents", to: "/documents" },
  { label: "Settings", to: "/settings" },
];

export function Layout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Keeps the browser tab readable with several Caretree tabs open,
  // instead of every authenticated page saying just "Caretree".
  useEffect(() => {
    const current = navItems.find((item) => item.to === location.pathname);
    document.title = current ? `${current.label} · Caretree` : "Caretree";
  }, [location.pathname]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <AppBar position="static" color="transparent" elevation={0} className="no-print">
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="Open navigation"
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { xs: "inline-flex", md: "none" }, mr: 1 }}
          >
            <MenuIcon />
          </IconButton>
          <Box
            component={RouterLink}
            to="/app"
            sx={{ flexGrow: 1, color: "inherit", textDecoration: "none", display: "inline-flex" }}
          >
            <Logo size={26} />
          </Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", display: { xs: "none", md: "flex" } }}>
            {navItems.map((item) => (
              <Button
                key={item.to}
                color="inherit"
                component={RouterLink}
                to={item.to}
                sx={{ fontWeight: location.pathname === item.to ? 700 : 500 }}
              >
                {item.label}
              </Button>
            ))}
            <ThemeToggleButton />
            <Button variant="outlined" onClick={handleLogout}>
              Log out
            </Button>
          </Stack>
          <ThemeToggleButton sx={{ display: { xs: "inline-flex", md: "none" } }} />
          <Button
            variant="outlined"
            size="small"
            onClick={handleLogout}
            sx={{ display: { xs: "inline-flex", md: "none" } }}
          >
            Log out
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 240 }} role="presentation">
          <Box sx={{ px: 2, py: 2 }}>
            <Logo size={26} />
          </Box>
          <Divider />
          <List>
            {navItems.map((item) => (
              <ListItemButton
                key={item.to}
                component={RouterLink}
                to={item.to}
                selected={location.pathname === item.to}
                onClick={() => setDrawerOpen(false)}
              >
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Drawer>

      <Container component="main" sx={{ flexGrow: 1, py: 4 }}>
        <Outlet />
      </Container>
    </Box>
  );
}

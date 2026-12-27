import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import { IconButton, Tooltip } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { useThemeMode } from "../context/ThemeModeContext";

interface ThemeToggleButtonProps {
  sx?: SxProps<Theme>;
}

export function ThemeToggleButton({ sx }: ThemeToggleButtonProps) {
  const { mode, toggleMode } = useThemeMode();
  const label = mode === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <Tooltip title={label}>
      <IconButton color="inherit" aria-label={label} onClick={toggleMode} sx={sx}>
        {mode === "dark" ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
      </IconButton>
    </Tooltip>
  );
}

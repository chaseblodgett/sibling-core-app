import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import { Box, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { type CSSProperties, useEffect, useState } from "react";
import { gardenTone } from "../utils/familyColor";
import {
  passwordRequirements,
  passwordStrength,
  passwordStrengthLabel,
} from "../utils/password";

interface PasswordStrengthMeterProps {
  password: string;
  /** When given, the checklist also has "Not your email". */
  email?: string;
}

const SEGMENTS = 4;

const visuallyHidden: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};

/**
 * A four-segment strength bar with its label, and the requirement checklist
 * underneath. The checklist is always shown so the rule is known before the
 * first keystroke; the bar and label are guidance on top of it. Colour is
 * never the only signal: the label, the filled count and the check icons
 * each carry it too.
 */
export function PasswordStrengthMeter({ password, email }: PasswordStrengthMeterProps) {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const strength = passwordStrength(password);
  const label = passwordStrengthLabel(password);
  const requirements = passwordRequirements(password, email);

  const tone = strength === 1 ? "clay" : strength === 2 ? "gold" : "sage";
  const fill = gardenTone(tone, mode).border;
  const sage = gardenTone("sage", mode).border;

  // Announced only when the label changes, not on every keystroke.
  const [announced, setAnnounced] = useState("");
  useEffect(() => {
    const id = window.setTimeout(() => setAnnounced(label ? `Password strength: ${label}` : ""), 400);
    return () => window.clearTimeout(id);
  }, [label]);

  return (
    <Box sx={{ mt: 1 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minHeight: 20 }}>
        <Box sx={{ display: "flex", gap: "4px", flex: 1 }} aria-hidden>
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <Box
              key={i}
              sx={{
                flex: 1,
                height: 4,
                borderRadius: "2px",
                bgcolor: i < strength ? fill : "divider",
              }}
            />
          ))}
        </Box>
        <Typography
          variant="body2"
          aria-hidden
          sx={{ color: "text.secondary", fontSize: 13, minWidth: 72, textAlign: "right" }}
        >
          {label}
        </Typography>
        <span style={visuallyHidden} aria-live="polite">
          {announced}
        </span>
      </Box>
      <Box component="ul" sx={{ listStyle: "none", m: 0, mt: 1, p: 0, display: "grid", gap: 0.5 }}>
        {requirements.map((req) => (
          <Box
            component="li"
            key={req.id}
            sx={{ display: "flex", alignItems: "center", gap: 1, color: req.met ? "text.primary" : "text.secondary" }}
          >
            {req.met ? (
              <CheckCircleIcon sx={{ fontSize: 16, color: sage }} aria-hidden />
            ) : (
              <RadioButtonUncheckedIcon sx={{ fontSize: 16 }} aria-hidden />
            )}
            <Typography variant="body2" sx={{ fontSize: 13, color: "inherit" }}>
              {req.label}
              <span style={visuallyHidden}>{req.met ? " (done)" : " (not yet)"}</span>
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

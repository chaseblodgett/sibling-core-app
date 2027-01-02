import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import { Box, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useEffect, useState } from "react";
import { gardenTone } from "../utils/familyColor";
import {
  passwordProblem,
  passwordRequirements,
  passwordStrength,
  passwordStrengthLabel,
} from "../utils/password";
import { visuallyHidden } from "./marketing/visuallyHidden";

interface PasswordStrengthMeterProps {
  password: string;
  /** When given, the checklist also has "Not your email". */
  email?: string;
  /** Put on the rule checklist; pass the same id to the field's
   *  `describedBy` so screen readers hear the rules on focus. */
  id?: string;
  /** The field shows a rule error the checklist can't see (e.g. the server's
   *  "not your email" on a form that doesn't know the email). */
  ruleError?: boolean;
}

const SEGMENTS = 4;

/**
 * A four-segment strength bar with its label, and the requirement checklist
 * underneath. The checklist is always shown so the rule is known before the
 * first keystroke; the bar and label are guidance on top of it. Colour is
 * never the only signal: the label, the filled count and the check icons
 * each carry it too. A password that breaks a rule never reads as strong:
 * the bar stops at one segment and the label says so.
 */
export function PasswordStrengthMeter({ password, email, id, ruleError = false }: PasswordStrengthMeterProps) {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const requirements = passwordRequirements(password, email);

  // "Too short" (no segments) already says what's wrong; any other broken
  // rule caps the guidance so it can't contradict the field.
  const problem = password.length > 0 && (ruleError || !!passwordProblem(password, email) || requirements.some((r) => !r.met));
  const rawStrength = passwordStrength(password);
  const capped = problem && rawStrength > 0;
  const strength = capped ? 1 : rawStrength;
  const label = capped ? "Doesn't meet the rules" : passwordStrengthLabel(password);

  const tone = strength === 1 ? "clay" : strength === 2 ? "gold" : "sage";
  const fill = gardenTone(tone, mode).border;
  const sage = gardenTone("sage", mode).border;

  // Announced only when the label changes, not on every keystroke.
  const [announced, setAnnounced] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setAnnounced(label ? `Password strength: ${label}` : ""), 400);
    return () => window.clearTimeout(timer);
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
      {/* role="list" because Safari drops list semantics under list-style: none. */}
      <Box
        component="ul"
        id={id}
        role="list"
        sx={{ listStyle: "none", m: 0, mt: 1, p: 0, display: "grid", gap: 0.5 }}
      >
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

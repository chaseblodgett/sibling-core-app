import { Alert, Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { type FormEvent, useId, useState } from "react";
import { ApiError } from "../../api/client";
import { useNotify } from "../../context/NotificationContext";
import { useAccountActions } from "../../hooks/useAccountActions";
import { useBlurValidation } from "../../hooks/useBlurValidation";
import type { AuthUser } from "../../types";
import { friendlyAuthError } from "../../utils/authErrors";
import { passwordProblem } from "../../utils/password";
import { validateRequired } from "../../utils/validation";
import { PasswordField } from "../PasswordField";
import { PasswordStrengthMeter } from "../PasswordStrengthMeter";

// Change the password, or set a first one for an account made with Google
// (no current password to ask for then). useAccountActions stores the new token
// the server returns, so this tab stays signed in while every other
// session is refused.
export function PasswordSection({ user }: { user: AuthUser }) {
  const { changePassword } = useAccountActions();
  const notify = useNotify();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [error, setError] = useState<{ message: string; severity: "error" | "warning" } | null>(null);
  const [saving, setSaving] = useState(false);
  const rulesId = useId();

  const { errors, bind, revalidateOnChange, validateAll, setError: setFieldError, reset } = useBlurValidation(
    { current, next },
    {
      current: (v) => (user.has_password ? validateRequired(v, "Enter your current password") : undefined),
      next: (v) => passwordProblem(v, user.email),
    },
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validateAll()) return;

    setSaving(true);
    try {
      await changePassword({ current_password: current, new_password: next });
      setCurrent("");
      setNext("");
      reset();
      notify("Password updated. Your other devices will need to log in again.");
    } catch (err) {
      const message = friendlyAuthError(err, "password");
      if (err instanceof ApiError && err.status === 403 && user.has_password) {
        setFieldError("current", message);
      } else if (err instanceof ApiError && err.status === 400) {
        setFieldError("next", message);
      } else {
        const limited = err instanceof ApiError && err.status === 429;
        setError({ message, severity: limited ? "warning" : "error" });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Stack component="form" onSubmit={handleSubmit} noValidate spacing={2.5}>
      {error && <Alert severity={error.severity}>{error.message}</Alert>}
      {user.has_password && (
        <PasswordField
          label="Current password"
          name="current-password"
          value={current}
          onChange={(e) => {
            setCurrent(e.target.value);
            revalidateOnChange("current", e.target.value);
          }}
          {...bind("current")}
          error={!!errors.current}
          helperText={errors.current}
          autoComplete="current-password"
          fullWidth
        />
      )}
      <Box>
        <PasswordField
          label="New password"
          name="new-password"
          value={next}
          onChange={(e) => {
            setNext(e.target.value);
            revalidateOnChange("next", e.target.value);
          }}
          {...bind("next")}
          error={!!errors.next}
          helperText={errors.next}
          describedBy={rulesId}
          autoComplete="new-password"
          fullWidth
        />
        <PasswordStrengthMeter password={next} email={user.email} id={rulesId} ruleError={!!errors.next} />
      </Box>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 1.5, sm: 2 }} sx={{ alignItems: { sm: "center" } }}>
        <Box>
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {saving ? "Saving…" : user.has_password ? "Change password" : "Set password"}
          </Button>
        </Box>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          Saving signs you out on your other devices.
        </Typography>
      </Stack>
      {/* Lets a password manager file the new password under this account.
          Last, so the Stack's spacing never lands on a visible field. */}
      <input type="email" name="username" autoComplete="username" value={user.email} readOnly hidden />
    </Stack>
  );
}

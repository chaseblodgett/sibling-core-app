import { Alert, Box, Button, CircularProgress, Link, Stack, Typography } from "@mui/material";
import { type FormEvent, useEffect, useId, useState } from "react";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import { accountApi } from "../api/account";
import { ApiError } from "../api/client";
import { AuthLayout } from "../components/auth/AuthLayout";
import { PasswordField } from "../components/PasswordField";
import { PasswordStrengthMeter } from "../components/PasswordStrengthMeter";
import { useAuth } from "../context/AuthContext";
import { useNotify } from "../context/NotificationContext";
import { useBlurValidation } from "../hooks/useBlurValidation";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useNoindex } from "../hooks/useNoindex";
import { friendlyAuthError } from "../utils/authErrors";
import { passwordProblem } from "../utils/password";

const INVALID_LINK = "This reset link has expired or was already used.";
const MISMATCH = "Those passwords don't match";

export function ResetPasswordPage() {
  useDocumentMeta({
    title: "Choose a new password",
    description: "Choose a new password for your Caretree account.",
  });
  useNoindex();
  const { logout } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Read once, then scrubbed from the address bar so the token doesn't sit
  // in history or reach another site in a Referer header.
  const [token] = useState(() => searchParams.get("token") ?? "");
  const [invalid, setInvalid] = useState(!token);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<{ message: string; severity: "error" | "warning" } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const rulesId = useId();

  useEffect(() => {
    window.history.replaceState(null, "", "/reset-password");
    const meta = document.createElement("meta");
    meta.name = "referrer";
    meta.content = "no-referrer";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  // This form doesn't know the account's email, so the "not your email" rule
  // is left to the server.
  const { errors: fieldErrors, bind, revalidateOnChange, validateAll, setError: setFieldError } = useBlurValidation(
    { password, confirm },
    {
      password: (v) => passwordProblem(v),
      confirm: (v, values) => (v !== values.password ? MISMATCH : undefined),
    },
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validateAll()) return;

    setSubmitting(true);
    try {
      await accountApi.resetPassword(token, password);
      // Every older session is refused from now on; drop this browser's too.
      logout();
      notify("Password updated. Log in with your new one.");
      navigate("/login", { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 400 && err.message.startsWith(INVALID_LINK)) {
        setInvalid(true);
      } else if (err instanceof ApiError && err.status === 400) {
        // A password rule the server checks (the link isn't spent): say so
        // on the field and keep the form.
        setFieldError("password", friendlyAuthError(err, "password"));
        setSubmitting(false);
      } else {
        const limited = err instanceof ApiError && err.status === 429;
        setError({ message: friendlyAuthError(err, "reset"), severity: limited ? "warning" : "error" });
        setSubmitting(false);
      }
    }
  }

  if (invalid) {
    return (
      <AuthLayout title="This link has expired">
        <Stack spacing={3} sx={{ alignItems: "flex-start" }}>
          <Alert severity="error" sx={{ alignSelf: "stretch" }}>
            {INVALID_LINK}
          </Alert>
          <Button component={RouterLink} to="/forgot-password" variant="contained" size="large" fullWidth>
            Send a new link
          </Button>
          <Link component={RouterLink} to="/login" variant="body2">
            Back to log in
          </Link>
        </Stack>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Choose a new password" subtitle="Pick something you don't use anywhere else.">
      <Stack spacing={3} component="form" onSubmit={handleSubmit} noValidate>
        {error && <Alert severity={error.severity}>{error.message}</Alert>}
        <Box>
          <PasswordField
            label="New password"
            name="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              revalidateOnChange("password", e.target.value);
              // The confirmation is checked against this one.
              if (fieldErrors.confirm) setFieldError("confirm", e.target.value !== confirm ? MISMATCH : undefined);
            }}
            {...bind("password")}
            error={!!fieldErrors.password}
            helperText={fieldErrors.password}
            describedBy={rulesId}
            autoComplete="new-password"
            fullWidth
          />
          <PasswordStrengthMeter password={password} id={rulesId} ruleError={!!fieldErrors.password} />
        </Box>
        <PasswordField
          label="Confirm new password"
          name="confirm-password"
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            revalidateOnChange("confirm", e.target.value);
          }}
          {...bind("confirm")}
          error={!!fieldErrors.confirm}
          helperText={fieldErrors.confirm}
          autoComplete="new-password"
          fullWidth
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
          fullWidth
        >
          {submitting ? "Saving…" : "Save new password"}
        </Button>
      </Stack>
      <Typography variant="body2" sx={{ mt: 4 }}>
        <Link component={RouterLink} to="/login">Back to log in</Link>
      </Typography>
    </AuthLayout>
  );
}

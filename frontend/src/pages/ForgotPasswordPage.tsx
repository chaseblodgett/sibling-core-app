import { Alert, Button, CircularProgress, Link, Stack, TextField, Typography } from "@mui/material";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { accountApi } from "../api/account";
import { ApiError } from "../api/client";
import { AuthLayout } from "../components/auth/AuthLayout";
import { useBlurValidation } from "../hooks/useBlurValidation";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useNoindex } from "../hooks/useNoindex";
import { friendlyAuthError } from "../utils/authErrors";
import { validateEmail } from "../utils/validation";

export function ForgotPasswordPage() {
  useDocumentMeta({
    title: "Reset your password",
    description: "Enter your email and Caretree will send you a link to choose a new password.",
  });
  useNoindex();
  const location = useLocation();
  // LoginPage passes along what was typed there.
  const [email, setEmail] = useState(() => (location.state as { email?: string } | null)?.email ?? "");
  const [error, setError] = useState<{ message: string; severity: "error" | "warning" } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // The address the link was sent to, once it has been.
  const [sentTo, setSentTo] = useState<string | null>(null);

  // Switching between the form and the sent message replaces what had
  // focus, so move it on purpose: to the message when it appears, back to
  // the email field after "Use a different email". Not on first render.
  const sentRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (sentTo ? sentRef.current : emailRef.current)?.focus();
  }, [sentTo]);

  const { errors: fieldErrors, bind, revalidateOnChange, validateAll } = useBlurValidation(
    { email },
    { email: (v) => validateEmail(v) },
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validateAll()) return;

    setSubmitting(true);
    try {
      const address = email.trim();
      await accountApi.forgotPassword(address);
      moveFocus.current = true;
      setSentTo(address);
    } catch (err) {
      // A rate limit is a wait, not a mistake, so it's a warning.
      const limited = err instanceof ApiError && err.status === 429;
      setError({ message: friendlyAuthError(err, "forgot"), severity: limited ? "warning" : "error" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle={sentTo ? undefined : "Enter your email and we'll send you a link to choose a new one."}
    >
      {sentTo ? (
        <Stack spacing={3}>
          <Alert ref={sentRef} severity="success" role="status" tabIndex={-1} sx={{ outline: "none" }}>
            If there&apos;s a Caretree account for <strong>{sentTo}</strong>, a reset link is on its way. It works for
            one hour. If it hasn&apos;t arrived in a few minutes, check your spam folder.
          </Alert>
          <Stack spacing={1.5} sx={{ alignItems: "flex-start" }}>
            <Link component={RouterLink} to="/login" variant="body2">
              Back to log in
            </Link>
            <Link
              component="button"
              type="button"
              variant="body2"
              onClick={() => {
                moveFocus.current = true;
                setSentTo(null);
              }}
              sx={{ color: "text.secondary", textDecorationColor: "currentColor" }}
            >
              Use a different email
            </Link>
          </Stack>
        </Stack>
      ) : (
        <>
          <Stack spacing={3} component="form" onSubmit={handleSubmit} noValidate>
            {error && <Alert severity={error.severity}>{error.message}</Alert>}
            <TextField
              label="Email"
              type="email"
              name="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                revalidateOnChange("email", e.target.value);
              }}
              {...bind("email")}
              inputRef={emailRef}
              error={!!fieldErrors.email}
              helperText={fieldErrors.email}
              autoComplete="email"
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
              {submitting ? "Sending…" : "Send reset link"}
            </Button>
          </Stack>
          <Typography variant="body2" sx={{ mt: 4 }}>
            Remembered it? <Link component={RouterLink} to="/login">Log in</Link>
          </Typography>
        </>
      )}
    </AuthLayout>
  );
}

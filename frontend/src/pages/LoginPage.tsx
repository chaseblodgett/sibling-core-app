import { Alert, Box, Button, CircularProgress, Divider, Link, Stack, TextField, Typography } from "@mui/material";
import { type FormEvent, useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import type { Location } from "react-router-dom";
import { ApiError } from "../api/client";
import { AuthLayout } from "../components/auth/AuthLayout";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { PasswordField } from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";
import { useBlurValidation } from "../hooks/useBlurValidation";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { DEMO_LOADING_LABEL, useStartDemo } from "../hooks/useStartDemo";
import { useWarmApp } from "../hooks/useWarmApp";
import { friendlyAuthError } from "../utils/authErrors";
import { validateEmail } from "../utils/validation";

interface ServerError {
  message: string;
  severity: "error" | "warning";
}

// A rate limit is a wait, not a mistake, so it's a warning.
function serverError(err: unknown, context: "login" | "google"): ServerError {
  const limited = err instanceof ApiError && err.status === 429;
  return { message: friendlyAuthError(err, context), severity: limited ? "warning" : "error" };
}

export function LoginPage() {
  useDocumentMeta({
    title: "Log in",
    description:
      "Log in to Caretree to see your family's tasks, expenses, and documents in one shared place, or try the live demo without signing up.",
  });
  const { login, loginWithGoogle, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { start: startDemo, loading: demoLoading } = useStartDemo();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<ServerError | null>(null);
  // Stays true once signed in. This page is still on screen while the app's
  // code downloads, and an idle form would look like nothing had happened.
  const [submitting, setSubmitting] = useState(false);

  const { errors: fieldErrors, bind, revalidateOnChange, validateAll } = useBlurValidation(
    { email, password },
    {
      email: (v) => validateEmail(v),
      password: (v) => (v.length === 0 ? "Password is required" : undefined),
    },
  );

  const from = (location.state as { from?: Pick<Location, "pathname"> } | null)?.from;
  const destination = from?.pathname ?? "/app";
  useWarmApp(destination);

  async function handleGoogleIdToken(idToken: string) {
    setError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle(idToken);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(serverError(err, "google"));
      setSubmitting(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validateAll()) return;

    setSubmitting(true);
    try {
      await login(email, password);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(serverError(err, "login"));
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Log in" subtitle="Welcome back — sign in to your family.">
      <Stack spacing={3} component="form" onSubmit={handleSubmit} noValidate>
        {error && <Alert severity={error.severity}>{error.message}</Alert>}

        <GoogleSignInButton text="signin_with" onIdToken={handleGoogleIdToken} />

        <Divider>or</Divider>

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
          error={!!fieldErrors.email}
          helperText={fieldErrors.email}
          autoComplete="email"
          fullWidth
        />
        <Box>
          <PasswordField
            label="Password"
            name="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              revalidateOnChange("password", e.target.value);
            }}
            {...bind("password")}
            error={!!fieldErrors.password}
            helperText={fieldErrors.password}
            autoComplete="current-password"
            fullWidth
          />
          <Box sx={{ mt: 1, textAlign: "right" }}>
            <Link component={RouterLink} to="/forgot-password" state={{ email: email.trim() }} variant="body2">
              Forgot password?
            </Link>
          </Box>
        </Box>
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
          fullWidth
        >
          {submitting ? "Logging in…" : "Log in"}
        </Button>
      </Stack>

      <Stack spacing={1.5} sx={{ mt: 4, alignItems: "flex-start" }}>
        <Typography variant="body2">
          Don&apos;t have an account? <Link component={RouterLink} to="/signup">Sign up</Link>
        </Typography>

        {/* /login has no route guard redirecting an already-authenticated
            user away, so the demo CTA is hidden from one here. It can
            still show while a session is stored, if the user couldn't be
            loaded or logged in on another tab. That's safe: useStartDemo
            never replaces a stored session. */}
        {!user && (
          <Link
            component="button"
            type="button"
            variant="body2"
            onClick={startDemo}
            disabled={demoLoading}
            sx={{ color: "text.secondary", textDecorationColor: "currentColor" }}
          >
            {demoLoading ? DEMO_LOADING_LABEL : "Try the demo instead"}
          </Link>
        )}
      </Stack>
    </AuthLayout>
  );
}

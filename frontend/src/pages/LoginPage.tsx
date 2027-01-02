import { Alert, Box, Button, Divider, Link, Paper, Stack, TextField, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { type FormEvent, useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import type { Location } from "react-router-dom";
import { ApiError } from "../api/client";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { Logo } from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { DEMO_LOADING_LABEL, useStartDemo } from "../hooks/useStartDemo";
import { useWarmApp } from "../hooks/useWarmApp";
import { elevationShadow } from "../theme/elevation";
import { cardRadius } from "../theme/theme";
import { validateEmail } from "../utils/validation";

interface FieldErrors {
  email?: string;
  password?: string;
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
  const theme = useTheme();
  const { start: startDemo, loading: demoLoading } = useStartDemo();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  // Stays true once signed in. This page is still on screen while the app's
  // code downloads, and an idle form would look like nothing had happened.
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: Pick<Location, "pathname"> } | null)?.from;
  const destination = from?.pathname ?? "/app";
  useWarmApp(destination);

  async function handleGoogleIdToken(idToken: string) {
    setServerError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle(idToken);
      navigate(destination, { replace: true });
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Google sign-in failed. Try again.");
      setSubmitting(false);
    }
  }

  function validate(): boolean {
    const errors: FieldErrors = {};
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
    if (password.length === 0) {
      errors.password = "Password is required";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      navigate(destination, { replace: true });
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        mt: { xs: 4, sm: 8 },
        px: 2,
      }}
    >
      <Box component={RouterLink} to="/" sx={{ mb: 3, display: "inline-flex", textDecoration: "none" }}>
        <Logo size={32} />
      </Box>
      <Paper
        sx={{ p: 4, width: "100%", maxWidth: 400, borderRadius: `${cardRadius}px`, boxShadow: elevationShadow(theme.palette.mode, 1) }}
      >
        <Stack spacing={3} component="form" onSubmit={handleSubmit} noValidate>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Log in
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Welcome back — sign in to your family.
            </Typography>
          </Box>

          {serverError && <Alert severity="error">{serverError}</Alert>}

          <GoogleSignInButton text="signin_with" onIdToken={handleGoogleIdToken} />

          <Divider>or</Divider>

          <TextField
            label="Email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={!!fieldErrors.email}
            helperText={fieldErrors.email}
            autoComplete="email"
            fullWidth
          />
          <TextField
            label="Password"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={!!fieldErrors.password}
            helperText={fieldErrors.password}
            autoComplete="current-password"
            fullWidth
          />
          <Button type="submit" variant="contained" size="large" disabled={submitting} fullWidth>
            {submitting ? "Logging in…" : "Log in"}
          </Button>
          <Typography variant="body2">
            Don&apos;t have an account? <Link component={RouterLink} to="/signup">Sign up</Link>
          </Typography>

          {/* /login has no route guard redirecting an already-authenticated
              user away, so the demo CTA is hidden from one here. It can
              still show while a session is stored, if the user couldn't be
              loaded or logged in on another tab. That's safe: useStartDemo
              never replaces a stored session. */}
          {!user && (
            <>
              <Divider>or</Divider>

              <Button variant="text" onClick={startDemo} disabled={demoLoading} fullWidth>
                {demoLoading ? DEMO_LOADING_LABEL : "Try the live demo"}
              </Button>
            </>
          )}
        </Stack>
      </Paper>
    </Box>
  );
}

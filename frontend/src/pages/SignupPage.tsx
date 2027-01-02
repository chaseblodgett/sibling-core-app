import { Alert, Box, Button, Divider, Link, Paper, Stack, TextField, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { type FormEvent, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { AuthConsentNote } from "../components/AuthConsentNote";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { Logo } from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useWarmApp } from "../hooks/useWarmApp";
import { elevationShadow } from "../theme/elevation";
import { cardRadius } from "../theme/theme";
import { MIN_PASSWORD_LENGTH } from "../utils/password";
import { validateEmail, validateRequired } from "../utils/validation";

interface FieldErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
}

export function SignupPage() {
  useDocumentMeta({
    title: "Sign up",
    description:
      "Create a free Caretree account and give your siblings one shared place for a parent's tasks, expenses, and documents.",
  });
  const { signUp, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  useWarmApp("/app");
  const theme = useTheme();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  // Stays true once signed in. This page is still on screen while the app's
  // code downloads, and an idle form would look like nothing had happened.
  const [submitting, setSubmitting] = useState(false);

  async function handleGoogleIdToken(idToken: string) {
    setServerError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle(idToken);
      navigate("/app", { replace: true });
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Google sign-in failed. Try again.");
      setSubmitting(false);
    }
  }

  function validate(): boolean {
    const errors: FieldErrors = {};
    const firstNameError = validateRequired(firstName, "First name is required");
    if (firstNameError) errors.firstName = firstNameError;
    const lastNameError = validateRequired(lastName, "Last name is required");
    if (lastNameError) errors.lastName = lastNameError;
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
    if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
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
      await signUp(email, password, firstName.trim(), lastName.trim());
      navigate("/app", { replace: true });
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
              Sign up
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Create an account to get your family organized.
            </Typography>
          </Box>

          {serverError && <Alert severity="error">{serverError}</Alert>}

          <GoogleSignInButton text="signup_with" onIdToken={handleGoogleIdToken} />

          <Divider>or</Divider>

          <Stack direction="row" spacing={2}>
            <TextField
              label="First name"
              name="given-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              error={!!fieldErrors.firstName}
              helperText={fieldErrors.firstName}
              autoComplete="given-name"
              fullWidth
            />
            <TextField
              label="Last name"
              name="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              error={!!fieldErrors.lastName}
              helperText={fieldErrors.lastName}
              autoComplete="family-name"
              fullWidth
            />
          </Stack>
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
            helperText={fieldErrors.password ?? `At least ${MIN_PASSWORD_LENGTH} characters`}
            autoComplete="new-password"
            fullWidth
          />
          <Button type="submit" variant="contained" size="large" disabled={submitting} fullWidth>
            {submitting ? "Creating account…" : "Create account"}
          </Button>
          <AuthConsentNote />
          <Typography variant="body2">
            Already have an account? <Link component={RouterLink} to="/login">Log in</Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}

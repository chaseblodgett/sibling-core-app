import { Alert, Box, Button, CircularProgress, Divider, Link, Stack, TextField, Typography } from "@mui/material";
import { type FormEvent, useId, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { AuthConsentNote } from "../components/AuthConsentNote";
import { AuthLayout } from "../components/auth/AuthLayout";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { PasswordField } from "../components/PasswordField";
import { PasswordStrengthMeter } from "../components/PasswordStrengthMeter";
import { useAuth } from "../context/AuthContext";
import { useBlurValidation } from "../hooks/useBlurValidation";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { DEMO_LOADING_LABEL, useStartDemo } from "../hooks/useStartDemo";
import { useWarmApp } from "../hooks/useWarmApp";
import { friendlyAuthError } from "../utils/authErrors";
import { passwordProblem } from "../utils/password";
import { validateEmail, validateRequired } from "../utils/validation";

interface ServerError {
  message: string;
  severity: "error" | "warning";
  /** The email is taken: offer the way to log in with it. */
  taken?: boolean;
}

function serverError(err: unknown, context: "signup" | "google"): ServerError {
  const status = err instanceof ApiError ? err.status : undefined;
  return {
    message: friendlyAuthError(err, context),
    // A rate limit is a wait, not a mistake, so it's a warning.
    severity: status === 429 ? "warning" : "error",
    taken: context === "signup" && status === 409,
  };
}

export function SignupPage() {
  useDocumentMeta({
    title: "Sign up",
    description:
      "Create a free Caretree account and give your siblings one shared place for a parent's tasks, expenses, and documents.",
  });
  const { signUp, loginWithGoogle, user } = useAuth();
  const navigate = useNavigate();
  useWarmApp("/app");
  const { start: startDemo, loading: demoLoading } = useStartDemo();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<ServerError | null>(null);
  // Stays true once signed in. This page is still on screen while the app's
  // code downloads, and an idle form would look like nothing had happened.
  const [submitting, setSubmitting] = useState(false);
  const rulesId = useId();

  // The same rules as the server (utils/password.ts) and as
  // ConvertDemoDialog, which stands in for this page for demo users.
  const { errors: fieldErrors, bind, revalidateOnChange, validateAll, setError: setFieldError } = useBlurValidation(
    { firstName, lastName, email, password },
    {
      firstName: (v) => validateRequired(v, "First name is required"),
      lastName: (v) => validateRequired(v, "Last name is required"),
      email: (v) => validateEmail(v),
      password: (v, values) => passwordProblem(v, values.email),
    },
  );

  async function handleGoogleIdToken(idToken: string) {
    setError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle(idToken);
      navigate("/app", { replace: true });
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
      await signUp(email, password, firstName.trim(), lastName.trim());
      navigate("/app", { replace: true });
    } catch (err) {
      setError(serverError(err, "signup"));
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Sign up" subtitle="Create an account to get your family organized.">
      <Stack spacing={3} component="form" onSubmit={handleSubmit} noValidate>
        {error && (
          <Alert severity={error.severity}>
            {error.message}
            {error.taken && (
              <>
                {" "}
                <Link component={RouterLink} to="/login" sx={{ whiteSpace: "nowrap" }}>
                  Log in instead
                </Link>
              </>
            )}
          </Alert>
        )}

        <GoogleSignInButton text="signup_with" onIdToken={handleGoogleIdToken} />

        <Divider>or</Divider>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
          <TextField
            label="First name"
            name="given-name"
            value={firstName}
            onChange={(e) => {
              setFirstName(e.target.value);
              revalidateOnChange("firstName", e.target.value);
            }}
            {...bind("firstName")}
            error={!!fieldErrors.firstName}
            helperText={fieldErrors.firstName}
            autoComplete="given-name"
            fullWidth
          />
          <TextField
            label="Last name"
            name="family-name"
            value={lastName}
            onChange={(e) => {
              setLastName(e.target.value);
              revalidateOnChange("lastName", e.target.value);
            }}
            {...bind("lastName")}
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
          onChange={(e) => {
            setEmail(e.target.value);
            revalidateOnChange("email", e.target.value);
            // The password rule depends on the email.
            if (fieldErrors.password) setFieldError("password", passwordProblem(password, e.target.value));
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
            describedBy={rulesId}
            autoComplete="new-password"
            fullWidth
          />
          <PasswordStrengthMeter password={password} email={email} id={rulesId} ruleError={!!fieldErrors.password} />
        </Box>
        <Stack spacing={1.5}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
            fullWidth
          >
            {submitting ? "Creating account…" : "Create account"}
          </Button>
          <AuthConsentNote />
        </Stack>
      </Stack>

      <Stack spacing={1.5} sx={{ mt: 4, alignItems: "flex-start" }}>
        <Typography variant="body2">
          Already have an account? <Link component={RouterLink} to="/login">Log in</Link>
        </Typography>

        {/* Hidden from a signed-in visitor, for the same reason as on
            LoginPage: there's no route guard sending one away from here. */}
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

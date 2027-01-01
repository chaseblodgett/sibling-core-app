import { Alert, Stack, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useNotify } from "../context/NotificationContext";
import { AuthConsentNote } from "./AuthConsentNote";
import { FormDialog } from "./FormDialog";

// Same rules as SignupPage.tsx — this dialog's form is a stand-in for that
// page for demo users, so it validates identically rather than inventing
// its own notion of "valid email"/"long enough password".
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const MIN_PASSWORD_LENGTH = 8;

interface FieldErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
}

interface ConvertDemoDialogProps {
  open: boolean;
  onClose: () => void;
}

// Opened from DemoBanner, which renders on every authenticated route — so
// unlike SignupPage/LoginPage this isn't a dedicated page the user
// navigated to, it's an overlay on top of whatever page (/tasks,
// /expenses, ...) they already happened to be on.
export function ConvertDemoDialog({ open, onClose }: ConvertDemoDialogProps) {
  const { convertDemo } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const errors: FieldErrors = {};
    if (firstName.trim().length === 0) {
      errors.firstName = "First name is required";
    }
    if (lastName.trim().length === 0) {
      errors.lastName = "Last name is required";
    }
    if (!EMAIL_PATTERN.test(email)) {
      errors.email = "Enter a valid email address";
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function handleClose() {
    // Reset so the next time the banner's CTA reopens this, it isn't
    // showing the previous attempt's half-filled form or stale errors.
    setFirstName("");
    setLastName("");
    setEmail("");
    setPassword("");
    setFieldErrors({});
    setServerError(null);
    onClose();
  }

  async function handleSave() {
    setServerError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      await convertDemo({ email, password, first_name: firstName.trim(), last_name: lastName.trim() });
      handleClose();
      notify("You're all set — start by creating your family.");
      // Deliberately a plain push, not SignupPage/LoginPage's
      // `{ replace: true }`. Those pages replace because the user
      // navigated *to* a dedicated /login or /signup route they should
      // never land back on via back-button once authenticated. This
      // dialog is different: it's an overlay opened from whatever
      // authenticated route the user was already on (e.g. /tasks). That
      // route is still perfectly valid after conversion — same family
      // data, just a real account now — so replacing it in history would
      // strand the back button, skipping straight past the page the user
      // was deliberately on to whatever came before it. Pushing instead
      // keeps /tasks on the stack, so back from /app returns to exactly
      // where they were. (This mirrors Task 18's review: replace is only
      // right for a dedicated auth route, not an action taken inline on
      // an arbitrary page.)
      navigate("/app");
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "That didn't work. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormDialog
      open={open}
      title="Create your own account"
      onClose={handleClose}
      onSave={handleSave}
      saving={submitting}
      saveLabel="Create account"
      noValidate
      footerNote={<AuthConsentNote />}
    >
      {serverError && <Alert severity="error">{serverError}</Alert>}
      {/* The one thing a visitor can't guess from the form alone: the Marsh
          family they've been poking at is a sample, and it doesn't come
          with them. Saying so here — rather than letting them find out when
          /app lands on an empty "Create a family" screen — is the whole
          difference between a deliberate fresh start and a lost-my-data
          scare. Worded as what they get next, not as what they lose. */}
      <Typography variant="body2" sx={{ color: "text.secondary" }}>
        The Marsh family stays a sample — it won&rsquo;t come with you. Your account starts
        empty, ready for you to set up your own family and invite your siblings.
      </Typography>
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
    </FormDialog>
  );
}

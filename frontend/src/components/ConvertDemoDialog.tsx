import { Alert, Stack, TextField, Typography } from "@mui/material";
import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNotify } from "../context/NotificationContext";
import { useBlurValidation } from "../hooks/useBlurValidation";
import { friendlyAuthError } from "../utils/authErrors";
import { passwordProblem } from "../utils/password";
import { validateEmail, validateRequired } from "../utils/validation";
import { AuthConsentNote } from "./AuthConsentNote";
import { FormDialog } from "./FormDialog";
import { PasswordField } from "./PasswordField";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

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
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const rulesId = useId();

  // Same rules as SignupPage: this dialog is a stand-in for that page for
  // demo users, so it validates identically.
  const { errors: fieldErrors, bind, revalidateOnChange, validateAll, setError, reset } = useBlurValidation(
    { firstName, lastName, email, password },
    {
      firstName: (v) => validateRequired(v, "First name is required"),
      lastName: (v) => validateRequired(v, "Last name is required"),
      email: (v) => validateEmail(v),
      password: (v, values) => passwordProblem(v, values.email),
    },
  );

  function handleClose() {
    // Reset so the next time the banner's CTA reopens this, it isn't
    // showing the previous attempt's half-filled form or stale errors.
    setFirstName("");
    setLastName("");
    setEmail("");
    setPassword("");
    reset();
    setServerError(null);
    onClose();
  }

  async function handleSave() {
    setServerError(null);
    if (!validateAll()) return;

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
      setServerError(friendlyAuthError(err, "signup"));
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
          if (fieldErrors.password) setError("password", passwordProblem(password, e.target.value));
        }}
        {...bind("email")}
        error={!!fieldErrors.email}
        helperText={fieldErrors.email}
        autoComplete="email"
        fullWidth
      />
      <div>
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
      </div>
    </FormDialog>
  );
}

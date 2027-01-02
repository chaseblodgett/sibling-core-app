import { Alert, Box, Link, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { ApiError } from "../../api/client";
import { useNotify } from "../../context/NotificationContext";
import { useAccountActions } from "../../hooks/useAccountActions";
import type { AuthUser } from "../../types";
import { friendlyAuthError } from "../../utils/authErrors";
import { FormDialog } from "../FormDialog";
import { PasswordField } from "../PasswordField";

interface DeleteAccountDialogProps {
  user: AuthUser;
  open: boolean;
  onClose: () => void;
}

type ServerError = { message: string; severity: "error" | "warning"; soleOwner?: boolean };

// DESIGN.md › Destructive-action confirmation, typed-email variant: the one
// delete in the app that asks for more than a click, since nothing brings
// the account back. The server runs the same checks (email, password, sole
// owner) before it writes anything.
export function DeleteAccountDialog({ user, open, onClose }: DeleteAccountDialogProps) {
  const { deleteAccount } = useAccountActions();
  const notify = useNotify();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [serverError, setServerError] = useState<ServerError | null>(null);
  const [deleting, setDeleting] = useState(false);

  const emailMatches = email.trim().toLowerCase() === user.email.toLowerCase();
  const ready = emailMatches && (!user.has_password || password.length > 0);

  function handleClose() {
    if (deleting) return;
    setEmail("");
    setPassword("");
    setEmailError(undefined);
    setPasswordError(undefined);
    setServerError(null);
    onClose();
  }

  async function handleSave() {
    if (!ready) return;
    setServerError(null);
    setEmailError(undefined);
    setPasswordError(undefined);

    setDeleting(true);
    try {
      await deleteAccount({ email: email.trim(), current_password: password }, () =>
        navigate("/", { replace: true }),
      );
      notify("Your account has been deleted.");
    } catch (err) {
      const message = friendlyAuthError(err, "delete");
      const status = err instanceof ApiError ? err.status : 0;
      if (status === 409) setServerError({ message, severity: "warning", soleOwner: true });
      else if (status === 403 && user.has_password) setPasswordError(message);
      // The server's one 400 here is the email mismatch, whose own wording
      // ("Type your email address exactly to confirm.") fits the field.
      else if (status === 400) setEmailError(err instanceof ApiError && err.message ? err.message : message);
      else setServerError({ message, severity: status === 429 ? "warning" : "error" });
      setDeleting(false);
    }
  }

  return (
    <FormDialog
      open={open}
      title="Delete your account?"
      onClose={handleClose}
      onSave={handleSave}
      saving={deleting}
      saveDisabled={!ready}
      saveLabel="Delete account"
      savingLabel="Deleting…"
      destructive
      noValidate
    >
      {serverError && (
        <Alert severity={serverError.severity}>
          {serverError.message}
          {serverError.soleOwner && (
            <Box sx={{ mt: 1 }}>
              <Link component={RouterLink} to="/family" sx={{ fontWeight: 600, color: "inherit" }}>
                Go to Family
              </Link>
            </Box>
          )}
        </Alert>
      )}
      <Box component="ul" sx={{ m: 0, pl: 2.5, display: "grid", gap: 1, color: "text.secondary" }}>
        <Typography component="li" variant="body2">
          Families where you're the only member are deleted, along with their documents.
        </Typography>
        <Typography component="li" variant="body2">
          In families you share, what you added stays with the family, under another member.
        </Typography>
        <Typography component="li" variant="body2">
          If you're a family's only owner, make someone else an owner first.
        </Typography>
      </Box>
      <TextField
        label="Type your email to confirm"
        name="confirm-email"
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setEmailError(undefined);
        }}
        error={!!emailError}
        helperText={emailError ?? user.email}
        autoComplete="off"
        spellCheck={false}
        autoFocus
        fullWidth
      />
      {user.has_password && (
        <PasswordField
          label="Current password"
          name="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setPasswordError(undefined);
          }}
          error={!!passwordError}
          helperText={passwordError}
          autoComplete="current-password"
          fullWidth
        />
      )}
    </FormDialog>
  );
}

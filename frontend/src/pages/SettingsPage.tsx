import {
  Button,
  Divider,
  FormControlLabel,
  Link,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { notificationPreferencesApi } from "../api/notificationPreferences";
import { ApiError } from "../api/client";
import { ConvertDemoDialog } from "../components/ConvertDemoDialog";
import { SkeletonSettingsForm } from "../components/SkeletonSettingsForm";
import { useAuth } from "../context/AuthContext";
import { useNotify } from "../context/NotificationContext";
import type { DigestCadence } from "../types";

const CADENCE_LABEL: Record<DigestCadence, string> = {
  none: "Off",
  daily: "Daily",
  weekly: "Weekly",
};

// Shared so the privacy line below the card wraps inside the card's own
// right edge instead of running wider than it.
const SETTINGS_CARD_MAX_WIDTH = 480;

export function SettingsPage() {
  const { user } = useAuth();
  const notify = useNotify();
  const [taskAssignedEmail, setTaskAssignedEmail] = useState(true);
  const [digestCadence, setDigestCadence] = useState<DigestCadence>("none");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingCadence, setSavingCadence] = useState(false);
  const [convertDialogOpen, setConvertDialogOpen] = useState(false);

  useEffect(() => {
    notificationPreferencesApi
      .get()
      .then((prefs) => {
        setTaskAssignedEmail(prefs.task_assigned_email);
        setDigestCadence(prefs.digest_cadence);
      })
      .catch(() => {
        // defaults stay in place — the settings controls still work,
        // they just can't show what's actually saved
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleToggle(checked: boolean) {
    setTaskAssignedEmail(checked);
    setSaving(true);
    try {
      await notificationPreferencesApi.update(checked);
      notify(checked ? "You'll get an email when you're assigned a task." : "Task-assignment emails turned off.");
    } catch (err) {
      setTaskAssignedEmail(!checked);
      notify(err instanceof ApiError ? err.message : "Couldn't save that setting.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleCadenceChange(cadence: DigestCadence) {
    const previous = digestCadence;
    setDigestCadence(cadence);
    setSavingCadence(true);
    try {
      await notificationPreferencesApi.updateDigestCadence(cadence);
      notify(cadence === "none" ? "Digest emails turned off." : `You'll get a ${cadence} digest email.`);
    } catch (err) {
      setDigestCadence(previous);
      notify(err instanceof ApiError ? err.message : "Couldn't save that setting.", "error");
    } finally {
      setSavingCadence(false);
    }
  }

  if (loading) {
    return <SkeletonSettingsForm />;
  }

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Settings
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Notification preferences apply to every family you're part of.
      </Typography>

      <Paper sx={{ p: 3, maxWidth: SETTINGS_CARD_MAX_WIDTH }}>
        <Typography variant="h6" component="h2" gutterBottom>
          Email notifications
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={taskAssignedEmail}
              onChange={(e) => handleToggle(e.target.checked)}
              disabled={saving}
            />
          }
          label="Email me when I'm assigned a task"
        />

        <Divider sx={{ my: 2.5 }} />

        <Typography variant="h6" component="h2" gutterBottom>
          Digest email
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          A summary of what happened across your families, sent on a schedule instead of as it happens.
        </Typography>
        <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
          <Select
            size="small"
            value={digestCadence}
            onChange={(e) => handleCadenceChange(e.target.value as DigestCadence)}
            disabled={savingCadence}
            sx={{ minWidth: 140 }}
          >
            {(Object.keys(CADENCE_LABEL) as DigestCadence[]).map((cadence) => (
              <MenuItem key={cadence} value={cadence}>
                {CADENCE_LABEL[cadence]}
              </MenuItem>
            ))}
          </Select>
        </Stack>

        {user?.is_demo && (
          <>
            <Divider sx={{ my: 2.5 }} />

            <Typography variant="h6" component="h2" gutterBottom>
              Account
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              You're exploring a sample family. Create your own account and start fresh with your own family.
            </Typography>
            <Button variant="outlined" onClick={() => setConvertDialogOpen(true)}>
              Create your own account
            </Button>
          </>
        )}
      </Paper>

      <Typography sx={{ color: "text.secondary", fontSize: 13, mt: 2, maxWidth: SETTINGS_CARD_MAX_WIDTH }}>
        The <Link component={RouterLink} to="/privacy">privacy page</Link> says what Caretree keeps and how to have
        your account deleted.
      </Typography>

      <ConvertDemoDialog open={convertDialogOpen} onClose={() => setConvertDialogOpen(false)} />
    </>
  );
}

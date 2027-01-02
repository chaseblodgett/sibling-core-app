import { Divider, FormControlLabel, MenuItem, Select, Stack, Switch, Typography } from "@mui/material";
import { useState } from "react";
import { notificationPreferencesApi } from "../../api/notificationPreferences";
import { ApiError } from "../../api/client";
import { useNotify } from "../../context/NotificationContext";
import type { DigestCadence } from "../../types";

const CADENCE_LABEL: Record<DigestCadence, string> = {
  none: "Off",
  daily: "Daily",
  weekly: "Weekly",
};

interface NotificationsSectionProps {
  // Loaded by SettingsPage, which shows its skeleton until they arrive.
  initialTaskAssignedEmail: boolean;
  initialDigestCadence: DigestCadence;
}

export function NotificationsSection({ initialTaskAssignedEmail, initialDigestCadence }: NotificationsSectionProps) {
  const notify = useNotify();
  const [taskAssignedEmail, setTaskAssignedEmail] = useState(initialTaskAssignedEmail);
  const [digestCadence, setDigestCadence] = useState<DigestCadence>(initialDigestCadence);
  const [saving, setSaving] = useState(false);
  const [savingCadence, setSavingCadence] = useState(false);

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

  return (
    <>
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

      <Typography id="settings-digest-heading" variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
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
          labelId="settings-digest-heading"
          sx={{ minWidth: 140 }}
        >
          {(Object.keys(CADENCE_LABEL) as DigestCadence[]).map((cadence) => (
            <MenuItem key={cadence} value={cadence}>
              {CADENCE_LABEL[cadence]}
            </MenuItem>
          ))}
        </Select>
      </Stack>
    </>
  );
}

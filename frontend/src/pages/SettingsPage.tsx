import { Box, Link, Paper, Stack, Typography } from "@mui/material";
import { type ReactNode, useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { notificationPreferencesApi } from "../api/notificationPreferences";
import { AccountSection } from "../components/settings/AccountSection";
import { NotificationsSection } from "../components/settings/NotificationsSection";
import { PasswordSection } from "../components/settings/PasswordSection";
import { ProfileSection } from "../components/settings/ProfileSection";
import { SkeletonSettingsForm } from "../components/SkeletonSettingsForm";
import { useAuth } from "../context/AuthContext";
import type { DigestCadence } from "../types";

// Shared with the privacy line below the sections so it wraps inside their
// right edge instead of running wider. SkeletonSettingsForm matches it.
const SETTINGS_MAX_WIDTH = 640;

interface SettingsSectionProps {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}

// One card per section. The id is an anchor (/settings#password) and names
// the section for assistive tech through its heading.
function SettingsSection({ id, title, description, children }: SettingsSectionProps) {
  return (
    <Paper
      component="section"
      id={id}
      aria-labelledby={`${id}-heading`}
      sx={{ p: { xs: 2.5, sm: 3 }, scrollMarginTop: 24 }}
    >
      <Typography id={`${id}-heading`} variant="h6" component="h2">
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {description}
        </Typography>
      )}
      <Box sx={{ mt: 2.5 }}>{children}</Box>
    </Paper>
  );
}

export function SettingsPage() {
  const { user } = useAuth();
  const [taskAssignedEmail, setTaskAssignedEmail] = useState(true);
  const [digestCadence, setDigestCadence] = useState<DigestCadence>("none");
  const [loading, setLoading] = useState(true);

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

  if (loading || !user) {
    return <SkeletonSettingsForm />;
  }

  return (
    <>
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
        Settings
      </Typography>

      <Stack spacing={3} sx={{ maxWidth: SETTINGS_MAX_WIDTH }}>
        <SettingsSection id="profile" title="Profile" description="Your name as your families see it, and the color of your avatar.">
          <ProfileSection user={user} />
        </SettingsSection>

        {!user.is_demo && (
          <SettingsSection
            id="password"
            title={user.has_password ? "Change password" : "Set a password"}
            description={
              user.has_password
                ? "Pick something you don't use anywhere else."
                : "You sign in with Google. Add a password to log in with your email too."
            }
          >
            <PasswordSection user={user} />
          </SettingsSection>
        )}

        <SettingsSection
          id="notifications"
          title="Notifications"
          description="Emails Caretree sends you. These apply to every family you're part of."
        >
          <NotificationsSection initialTaskAssignedEmail={taskAssignedEmail} initialDigestCadence={digestCadence} />
        </SettingsSection>

        <SettingsSection
          id="account"
          title="Account"
          description={
            user.is_demo
              ? "You're exploring a sample family. Create your own account and start fresh with your own family."
              : "Deleting your account can't be undone."
          }
        >
          <AccountSection user={user} />
        </SettingsSection>
      </Stack>

      <Typography sx={{ color: "text.secondary", fontSize: 13, mt: 2, maxWidth: SETTINGS_MAX_WIDTH }}>
        The <Link component={RouterLink} to="/privacy">privacy page</Link> says what Caretree keeps and what
        deleting your account removes.
      </Typography>
    </>
  );
}

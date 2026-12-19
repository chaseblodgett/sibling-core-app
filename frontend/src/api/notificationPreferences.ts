import { apiClient } from "./client";
import type { DigestCadence, NotificationPreferences } from "../types";

export const notificationPreferencesApi = {
  get: () => apiClient.get<NotificationPreferences>("/me/notification-preferences"),
  update: (taskAssignedEmail: boolean) =>
    apiClient.patch<NotificationPreferences>("/me/notification-preferences", {
      task_assigned_email: taskAssignedEmail,
    }),
  updateDigestCadence: (digestCadence: DigestCadence) =>
    apiClient.patch<NotificationPreferences>("/me/notification-preferences", {
      digest_cadence: digestCadence,
    }),
};

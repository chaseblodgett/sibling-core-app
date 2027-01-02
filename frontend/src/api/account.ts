// The account calls only the auth pages and Settings make. They're kept out
// of auth.ts, which AuthContext loads on every page, `/` included.
import { apiClient } from "./client";
import type { AuthResponse, AuthUser, GardenHue } from "../types";

export interface UpdateProfilePayload {
  first_name: string;
  last_name: string;
  avatar_color: GardenHue | null;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}

export interface DeleteAccountPayload {
  email: string;
  current_password: string;
}

export const accountApi = {
  forgotPassword: (email: string) => apiClient.post<{ message: string }>("/auth/password/forgot", { email }),
  resetPassword: (token: string, password: string) =>
    apiClient.post<void>("/auth/password/reset", { token, password }),
  updateProfile: (payload: UpdateProfilePayload) => apiClient.patch<AuthUser>("/auth/me", payload),
  changePassword: (payload: ChangePasswordPayload) => apiClient.post<AuthResponse>("/auth/me/password", payload),
  deleteAccount: (payload: DeleteAccountPayload) => apiClient.delete<void>("/auth/me", payload),
};

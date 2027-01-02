import { apiClient } from "./client";
import type { AuthResponse, AuthUser, GardenHue } from "../types";

export interface SignUpPayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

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

export const authApi = {
  signUp: (payload: SignUpPayload) => apiClient.post<AuthResponse>("/auth/signup", payload),
  login: (payload: LoginPayload) => apiClient.post<AuthResponse>("/auth/login", payload),
  google: (idToken: string) => apiClient.post<AuthResponse>("/auth/google", { id_token: idToken }),
  me: () => apiClient.get<AuthUser>("/auth/me"),
  forgotPassword: (email: string) => apiClient.post<{ message: string }>("/auth/password/forgot", { email }),
  resetPassword: (token: string, password: string) =>
    apiClient.post<void>("/auth/password/reset", { token, password }),
  updateProfile: (payload: UpdateProfilePayload) => apiClient.patch<AuthUser>("/auth/me", payload),
  changePassword: (payload: ChangePasswordPayload) => apiClient.post<AuthResponse>("/auth/me/password", payload),
  deleteAccount: (payload: DeleteAccountPayload) => apiClient.delete<void>("/auth/me", payload),
};

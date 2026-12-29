import { apiClient } from "./client";
import type { AuthResponse } from "../types";

export interface ConvertDemoPayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

export const demoApi = {
  start: () => apiClient.post<AuthResponse>("/auth/demo"),
  convert: (payload: ConvertDemoPayload) => apiClient.post<AuthResponse>("/auth/demo/convert", payload),
};

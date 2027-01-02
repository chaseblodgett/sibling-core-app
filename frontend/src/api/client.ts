// Thin fetch wrapper for calling the Go backend's /api/v1 routes.
import { tokenStorage } from "./tokenStorage";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api/v1";

export class ApiError extends Error {
  status: number;
  /** Seconds to wait before retrying, from a 429's body or Retry-After header. */
  retryAfter?: number;

  constructor(status: number, message: string, retryAfter?: number) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = tokenStorage.get();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      // Stale or expired token — drop it so the app treats us as logged out.
      // Only if it's still the token this request sent: a slow request from
      // before a password change or a login in another tab must not clear
      // the newer one.
      if (token && tokenStorage.get() === token) {
        tokenStorage.clear();
      }
    }
    const body = await response.json().catch(() => ({ message: response.statusText }));
    const headerSeconds = Number(response.headers.get("Retry-After"));
    const retryAfter =
      typeof body.retry_after_seconds === "number"
        ? body.retry_after_seconds
        : headerSeconds > 0
          ? headerSeconds
          : undefined;
    throw new ApiError(response.status, body.message ?? "Request failed", retryAfter);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "DELETE", body: body ? JSON.stringify(body) : undefined }),
};

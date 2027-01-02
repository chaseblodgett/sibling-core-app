import { createContext, startTransition, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { authApi, type ChangePasswordPayload, type DeleteAccountPayload, type UpdateProfilePayload } from "../api/auth";
import { demoApi, type ConvertDemoPayload } from "../api/demo";
import { ApiError } from "../api/client";
import { tokenStorage } from "../api/tokenStorage";
import type { AuthUser } from "../types";

// How many times to retry the startup "am I still logged in" check before
// giving up, and how long to wait between attempts.
const BOOTSTRAP_MAX_ATTEMPTS = 3;
const BOOTSTRAP_RETRY_DELAY_MS = 1000;

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  /** True once the demo session is stored. False, with storage left as it
   * is, if there is a session already or the demo is no longer wanted.
   * `enterApp` should navigate to the app; it runs as the session starts. */
  startDemo: (isWanted: () => boolean, enterApp: () => void) => Promise<boolean>;
  convertDemo: (payload: ConvertDemoPayload) => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
  /** Changing the password invalidates older tokens, so this stores the fresh one. */
  changePassword: (payload: ChangePasswordPayload) => Promise<void>;
  /** Deletes the account, then logs out. `leave` navigates off the signed-in
   * page; it runs with the logout, as startDemo's `enterApp` does. */
  deleteAccount: (payload: DeleteAccountPayload, leave?: () => void) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = tokenStorage.get();
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function bootstrap() {
      for (let attempt = 1; attempt <= BOOTSTRAP_MAX_ATTEMPTS; attempt++) {
        try {
          const me = await authApi.me();
          if (!cancelled) setUser(me);
          return;
        } catch (err) {
          // A genuine 401 means this token really is invalid — stop
          // retrying and log out for real. Anything else (the backend
          // being briefly unreachable mid-deploy/restart, a 5xx, a
          // network blip) is not proof the session is bad, so keep the
          // token and retry a couple of times rather than immediately
          // booting the user to the login page over a transient error.
          if (err instanceof ApiError && err.status === 401) {
            tokenStorage.clear();
            return;
          }
          if (attempt < BOOTSTRAP_MAX_ATTEMPTS) {
            await new Promise((resolve) => setTimeout(resolve, BOOTSTRAP_RETRY_DELAY_MS));
          }
        }
      }
    }

    bootstrap().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  async function login(email: string, password: string) {
    const res = await authApi.login({ email, password });
    tokenStorage.set(res.token);
    setUser(res.user);
  }

  async function signUp(email: string, password: string, firstName: string, lastName: string) {
    const res = await authApi.signUp({ email, password, first_name: firstName, last_name: lastName });
    tokenStorage.set(res.token);
    setUser(res.user);
  }

  async function loginWithGoogle(idToken: string) {
    const res = await authApi.google(idToken);
    tokenStorage.set(res.token);
    setUser(res.user);
  }

  // Storage is checked rather than `user`, which doesn't know about a login
  // on another tab, and checked twice, because that can happen while the
  // request is out.
  //
  // The session and the move into the app are one transition, so the page
  // that started the demo stays as it is until the app's code is in, rather
  // than switching to its signed-in version for the length of the download.
  async function startDemo(isWanted: () => boolean, enterApp: () => void) {
    if (tokenStorage.get()) return false;
    const res = await demoApi.start();
    if (!isWanted() || tokenStorage.get()) return false;
    tokenStorage.set(res.token);
    startTransition(() => {
      setUser(res.user);
      enterApp();
    });
    return true;
  }

  async function convertDemo(payload: ConvertDemoPayload) {
    const res = await demoApi.convert(payload);
    tokenStorage.set(res.token);
    setUser(res.user);
  }

  async function updateProfile(payload: UpdateProfilePayload) {
    setUser(await authApi.updateProfile(payload));
  }

  async function changePassword(payload: ChangePasswordPayload) {
    const res = await authApi.changePassword(payload);
    tokenStorage.set(res.token);
    setUser(res.user);
  }

  // One transition for the logout and the move away, so ProtectedRoute never
  // renders signed out on the page being left and sends it to /login
  // instead (react-router runs its navigations as transitions).
  async function deleteAccount(payload: DeleteAccountPayload, leave?: () => void) {
    await authApi.deleteAccount(payload);
    startTransition(() => {
      logout();
      leave?.();
    });
  }

  function logout() {
    tokenStorage.clear();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signUp, loginWithGoogle, startDemo, convertDemo, updateProfile, changePassword, deleteAccount, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

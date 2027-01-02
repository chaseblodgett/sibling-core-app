import { createContext, startTransition, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { authApi } from "../api/auth";
import { demoApi, type ConvertDemoPayload } from "../api/demo";
import { ApiError } from "../api/client";
import { tokenStorage } from "../api/tokenStorage";
import type { AuthResponse, AuthUser } from "../types";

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
  /** Stores a token and user the server just issued (a password change's
   * fresh token). The account calls live in hooks/useAccountActions, out of
   * the code every page loads. */
  setSession: (res: AuthResponse) => void;
  setUser: (user: AuthUser) => void;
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

  function setSession(res: AuthResponse) {
    tokenStorage.set(res.token);
    setUser(res.user);
  }

  async function login(email: string, password: string) {
    setSession(await authApi.login({ email, password }));
  }

  async function signUp(email: string, password: string, firstName: string, lastName: string) {
    setSession(await authApi.signUp({ email, password, first_name: firstName, last_name: lastName }));
  }

  async function loginWithGoogle(idToken: string) {
    setSession(await authApi.google(idToken));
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
    setSession(await demoApi.convert(payload));
  }

  function logout() {
    tokenStorage.clear();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signUp, loginWithGoogle, startDemo, convertDemo, setSession, setUser, logout }}>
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

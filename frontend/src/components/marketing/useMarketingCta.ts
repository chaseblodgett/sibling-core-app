import { tokenStorage } from "../../api/tokenStorage";
import { useAuth } from "../../context/AuthContext";

export interface MarketingCta {
  label: string;
  to: string;
}

/** Shared by every marketing page's header and its own sections, so the sign-in state and CTA are decided once. */
export function useMarketingCta() {
  const { user } = useAuth();
  // A stored token counts even without a user: if the server can't be
  // reached, auth settles with no user but keeps the session, and the demo
  // button would only lead to it. An expired token is cleared before then.
  const signedIn = user !== null || tokenStorage.get() !== null;
  const primaryCta: MarketingCta = signedIn ? { label: "Go to Dashboard", to: "/app" } : { label: "Sign up free", to: "/signup" };
  return { signedIn, primaryCta };
}

import { startTransition } from "react";
import {
  accountApi,
  type ChangePasswordPayload,
  type DeleteAccountPayload,
  type UpdateProfilePayload,
} from "../api/account";
import { useAuth } from "../context/AuthContext";

/**
 * Settings' account calls, with the session updates each one needs. Kept
 * out of AuthContext so the code every page loads, `/` included, doesn't
 * carry them.
 */
export function useAccountActions() {
  const { setSession, setUser, logout } = useAuth();

  return {
    async updateProfile(payload: UpdateProfilePayload) {
      setUser(await accountApi.updateProfile(payload));
    },

    /** Changing the password invalidates older tokens, so this stores the fresh one. */
    async changePassword(payload: ChangePasswordPayload) {
      setSession(await accountApi.changePassword(payload));
    },

    /**
     * Deletes the account, then logs out. `leave` navigates off the
     * signed-in page. The logout and the move away are one transition, so
     * ProtectedRoute never renders signed out on the page being left and
     * sends it to /login instead (react-router runs its navigations as
     * transitions).
     */
    async deleteAccount(payload: DeleteAccountPayload, leave?: () => void) {
      await accountApi.deleteAccount(payload);
      startTransition(() => {
        logout();
        leave?.();
      });
    },
  };
}

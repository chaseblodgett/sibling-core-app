import { Alert } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useEffect, useRef, useState } from "react";
import { loadGoogleIdentity } from "../utils/loadGoogleIdentity";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
// Google sizes its button in fixed pixels, at most 400. It takes the full
// column up to that, so in the 420px auth column it stops 10px short of the
// fields on each side; narrower columns get an exact fit.
const MAX_WIDTH = 400;

interface GoogleSignInButtonProps {
  text: "signin_with" | "signup_with";
  onIdToken: (idToken: string) => void;
}

// Renders Google's own "Sign in with Google" button via the Identity
// Services script, which is requested on mount (utils/loadGoogleIdentity)
// so only the pages that show this button pay for it. One 5s limit covers
// the whole wait: a script that errors, or whose own calls throw, shows the
// alert at once, and one that neither loads nor errors shows it when the
// limit runs out. A script that arrives after the alert is up is ignored.
export function GoogleSignInButton({ text, onIdToken }: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [unavailable, setUnavailable] = useState(!CLIENT_ID);
  const mode = useTheme().palette.mode;

  useEffect(() => {
    if (!CLIENT_ID) return;

    let active = true;
    const fail = () => {
      if (active) setUnavailable(true);
    };
    const timer = setTimeout(fail, 5000);

    loadGoogleIdentity().then(() => {
      if (!active) return;
      clearTimeout(timer);
      window.google!.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: (response) => onIdToken(response.credential),
      });
      if (containerRef.current) {
        // Drops the button drawn for the previous mode, if any.
        containerRef.current.replaceChildren();
        window.google!.accounts.id.renderButton(containerRef.current, {
          // DESIGN.md › Third-party widget theming.
          theme: mode === "dark" ? "filled_black" : "outline",
          size: "large",
          text,
          width: Math.min(MAX_WIDTH, containerRef.current.clientWidth),
        });
      }
    }).catch(() => {
      clearTimeout(timer);
      fail();
    });

    return () => {
      active = false;
      clearTimeout(timer);
    };
    // onIdToken is passed fresh each render from the caller but identifies
    // the same callback semantically; re-initializing on every change would
    // re-render Google's button and is unnecessary.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, mode]);

  if (unavailable) {
    return <Alert severity="warning">Google sign-in isn't available right now.</Alert>;
  }

  // Google's large button is 40px tall; reserve it so the form doesn't
  // jump when the button arrives after the script loads. Centred, so when
  // its 400px cap stops short of the fields, the gap is even on both sides.
  return <div ref={containerRef} style={{ minHeight: 40, display: "flex", justifyContent: "center" }} />;
}

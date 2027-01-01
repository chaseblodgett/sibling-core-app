import { Link, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { OpensInNewTab } from "./marketing/OpensInNewTab";

/**
 * Shown under "Create account", on SignupPage and ConvertDemoDialog alike —
 * both create a real account. Opens in a new tab, since leaving either form
 * would clear what's already typed.
 */
export function AuthConsentNote() {
  return (
    <Typography sx={{ color: "text.secondary", fontSize: 13 }}>
      By creating an account, you're okay with the{" "}
      <Link component={RouterLink} to="/terms" target="_blank" rel="noopener noreferrer">
        terms
        <OpensInNewTab />
      </Link>
      . The{" "}
      <Link component={RouterLink} to="/privacy" target="_blank" rel="noopener noreferrer">
        privacy page
        <OpensInNewTab />
      </Link>{" "}
      says what's kept.
    </Typography>
  );
}

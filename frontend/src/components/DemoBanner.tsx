import { Box, Button, Typography, alpha, useTheme } from "@mui/material";
import { useAuth } from "../context/AuthContext";

interface DemoBannerProps {
  onConvertClick: () => void;
}

// Persistent, non-dismissible strip shown on every authenticated route
// while the signed-in user is a demo account. No close affordance by
// design — it goes away only once the account is converted (or the demo
// expires), never from a user dismissing it.
//
// Tinted with `warning` (DESIGN.md's warm clay accent, already used
// elsewhere in the app for calm informational notices — see
// GoogleSignInButton's "Google sign-in isn't available right now" —
// not just hard errors) rather than `error` red, since this isn't a
// problem the user needs to react to. The tint is a light alpha wash
// over the page background, so body text stays `text.primary`/ink,
// which keeps contrast far above AA (verified >11:1 in both themes at
// these alphas) regardless of the exact tint strength.
export function DemoBanner({ onConvertClick }: DemoBannerProps) {
  const { user } = useAuth();
  const theme = useTheme();

  if (!user?.is_demo) return null;

  const tintAlpha = theme.palette.mode === "dark" ? 0.18 : 0.16;

  return (
    <Box
      role="status"
      className="no-print"
      sx={{
        width: "100%",
        flexShrink: 0,
        backgroundColor: alpha(theme.palette.warning.main, tintAlpha),
        borderBottom: "1px solid",
        borderColor: alpha(theme.palette.warning.main, 0.35),
        px: 2,
        py: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <Typography variant="body2" component="p" sx={{ color: "text.primary" }}>
        You&rsquo;re exploring a sample family — changes reset in 24 hours.{" "}
        <Button
          variant="text"
          onClick={onConvertClick}
          sx={{
            display: "inline",
            p: 0,
            minWidth: 0,
            verticalAlign: "baseline",
            fontSize: "inherit",
            lineHeight: "inherit",
            fontWeight: 700,
            textDecoration: "underline",
            color: "text.primary",
            "&:hover": { textDecoration: "underline", backgroundColor: "transparent" },
          }}
        >
          Create your own account &rarr;
        </Button>
      </Typography>
    </Box>
  );
}

import { Button } from "@mui/material";
import { useStartDemo } from "../../hooks/useStartDemo";

const DEMO_LABEL = "Try the live demo";
const DEMO_LOADING_LABEL = "Setting up your sample family…";

/**
 * "Try the live demo" — the hero's contained button for a signed-out
 * visitor. The label stays sized to its own text, so the button grows
 * while the demo spins up rather than showing a spinner at a fixed width.
 */
export function DemoButton() {
  const { start, loading } = useStartDemo();

  return (
    <Button
      variant="contained"
      size="large"
      onClick={loading ? undefined : start}
      // Not `disabled`, which would drop keyboard focus. The label stays
      // in the text colour because it's worth reading, and the theme's
      // disabled grey is too faint.
      aria-disabled={loading}
      disableRipple={loading}
      sx={{
        '&[aria-disabled="true"], &[aria-disabled="true"]:hover': {
          bgcolor: "divider",
          color: "text.primary",
          cursor: "default",
        },
      }}
    >
      {loading ? DEMO_LOADING_LABEL : DEMO_LABEL}
    </Button>
  );
}

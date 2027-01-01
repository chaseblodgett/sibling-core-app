import { Box } from "@mui/material";
import { visuallyHidden } from "./visuallyHidden";

/** Tells screen readers that the link it ends opens in a new tab. */
export function OpensInNewTab() {
  return (
    <Box component="span" sx={visuallyHidden}>
      {" "}
      (opens in new tab)
    </Box>
  );
}

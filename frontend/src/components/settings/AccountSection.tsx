import { Button } from "@mui/material";
import { useState } from "react";
import type { AuthUser } from "../../types";
import { ConvertDemoDialog } from "../ConvertDemoDialog";
import { DeleteAccountDialog } from "./DeleteAccountDialog";

// A demo user has no account to delete (the API refuses), so they get the
// way into a real one instead. SettingsPage gives each case its own
// description line.
export function AccountSection({ user }: { user: AuthUser }) {
  const [dialogOpen, setDialogOpen] = useState(false);

  if (user.is_demo) {
    return (
      <>
        <Button variant="outlined" onClick={() => setDialogOpen(true)}>
          Create your own account
        </Button>
        <ConvertDemoDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
      </>
    );
  }

  return (
    <>
      <Button variant="outlined" color="error" onClick={() => setDialogOpen(true)}>
        Delete account
      </Button>
      <DeleteAccountDialog user={user} open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  );
}

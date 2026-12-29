import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PrintIcon from "@mui/icons-material/Print";
import { Alert, Button, Stack } from "@mui/material";
import { useEffect, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import { ApiError } from "../api/client";
import { parentsApi } from "../api/parents";
import { EmergencyCard } from "../components/EmergencyCard";
import { SkeletonEmergencyCard } from "../components/SkeletonEmergencyCard";
import type { Parent } from "../types";

// A printable/shareable one-pager per parent — the same key-info fields
// ParentKeyInfo already collects, laid out for someone who needs them
// fast (an ER intake form, hospital paperwork, a new caregiver) rather
// than for editing. Read-only by design: editing stays on the Parents
// page where ParentKeyInfo already lives. The card itself is
// components/EmergencyCard.tsx — this page owns only the surrounding
// chrome: loading/error states and the back/print button row.
export function EmergencyCardPage() {
  const { id } = useParams<{ id: string }>();
  const [parent, setParent] = useState<Parent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    parentsApi
      .get(id)
      .then(setParent)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load this parent."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <SkeletonEmergencyCard />;
  }

  if (error || !parent) {
    return <Alert severity="error">{error ?? "That parent couldn't be found."}</Alert>;
  }

  return (
    <>
      <Stack direction="row" spacing={2} sx={{ mb: 2 }} className="no-print">
        <Button component={RouterLink} to="/parents" startIcon={<ArrowBackIcon />}>
          Back to Parents
        </Button>
        <Button variant="contained" startIcon={<PrintIcon />} onClick={() => window.print()}>
          Print
        </Button>
      </Stack>

      <EmergencyCard parent={parent} className="print-card" data-tour="emergency-card" />
    </>
  );
}

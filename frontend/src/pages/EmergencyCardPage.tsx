import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PrintIcon from "@mui/icons-material/Print";
import { Alert, Box, Button, CircularProgress, Divider, Stack, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import { ApiError } from "../api/client";
import { parentsApi } from "../api/parents";
import { Logo } from "../components/Logo";
import type { Parent } from "../types";

function Field({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="caption" sx={{ textTransform: "uppercase", letterSpacing: 0.5, color: "text.secondary" }}>
        {label}
      </Typography>
      <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
        {value}
      </Typography>
    </Box>
  );
}

// A printable/shareable one-pager per parent — the same key-info fields
// ParentKeyInfo already collects, laid out for someone who needs them
// fast (an ER intake form, hospital paperwork, a new caregiver) rather
// than for editing. Read-only by design: editing stays on the Parents
// page where ParentKeyInfo already lives.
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
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
        <CircularProgress sx={{ color: "primary.main" }} />
      </Box>
    );
  }

  if (error || !parent) {
    return <Alert severity="error">{error ?? "That parent couldn't be found."}</Alert>;
  }

  const hasAnyInfo = [
    parent.doctor_name,
    parent.doctor_phone,
    parent.emergency_contact_name,
    parent.emergency_contact_phone,
    parent.insurance_provider,
    parent.insurance_member_id,
    parent.allergies,
    parent.medications,
  ].some(Boolean);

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

      <Box
        className="print-card"
        sx={{
          maxWidth: 560,
          mx: "auto",
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          p: 4,
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Logo variant="full" size={22} color="mono" />
        </Box>
        <Typography variant="h4" component="h1" sx={{ fontFamily: "Fraunces, serif" }}>
          Emergency info
        </Typography>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          {parent.name}
          {parent.relation ? ` — ${parent.relation}` : ""}
        </Typography>
        <Divider sx={{ my: 2 }} />

        {hasAnyInfo ? (
          <>
            <Field label="Doctor" value={parent.doctor_name} />
            <Field label="Doctor phone" value={parent.doctor_phone} />
            <Field label="Emergency contact" value={parent.emergency_contact_name} />
            <Field label="Emergency contact phone" value={parent.emergency_contact_phone} />
            <Field label="Insurance provider" value={parent.insurance_provider} />
            <Field label="Insurance member ID" value={parent.insurance_member_id} />
            <Field label="Allergies" value={parent.allergies} />
            <Field label="Medications" value={parent.medications} />
          </>
        ) : (
          <Typography variant="body2" color="text.secondary">
            No key info saved yet for {parent.name} — add it from the Parents page first.
          </Typography>
        )}

        <Divider sx={{ my: 2 }} />
        <Typography variant="caption" color="text.secondary">
          Printed from Caretree on {new Date().toLocaleDateString()}
        </Typography>
      </Box>
    </>
  );
}

import type { BoxProps } from "@mui/material";
import { Box, Divider, Typography } from "@mui/material";
import type { ElementType } from "react";
import type { Parent } from "../types";
import { emergencyCardRadius } from "../theme/theme";
import { Logo } from "./Logo";

interface EmergencyField {
  /** Matches the `Parent` key it reads from; mirrored onto the rendered
   *  row's `data-field` attribute so a consumer can find one field. */
  key: keyof Parent;
  label: string;
  value?: string;
}

function fieldsFor(parent: Parent): EmergencyField[] {
  return [
    { key: "doctor_name", label: "Doctor", value: parent.doctor_name },
    { key: "doctor_phone", label: "Doctor phone", value: parent.doctor_phone },
    { key: "emergency_contact_name", label: "Emergency contact", value: parent.emergency_contact_name },
    { key: "emergency_contact_phone", label: "Emergency contact phone", value: parent.emergency_contact_phone },
    { key: "insurance_provider", label: "Insurance provider", value: parent.insurance_provider },
    { key: "insurance_member_id", label: "Insurance member ID", value: parent.insurance_member_id },
    { key: "allergies", label: "Allergies", value: parent.allergies },
    { key: "medications", label: "Medications", value: parent.medications },
  ];
}

export interface EmergencyCardProps extends BoxProps {
  parent: Parent;
  /** Heading element for "Emergency info" (default `h1`). */
  headingComponent?: ElementType;
  /** The "Printed from Caretree on <date>" footer and its divider (default `true`). */
  showFooter?: boolean;
}

// The card's look and content only — print chrome (back/print buttons,
// the .print-card stylesheet in index.css) and the page's loading/error
// states stay on EmergencyCardPage.
export function EmergencyCard({ parent, headingComponent = "h1", showFooter = true, sx, ...boxProps }: EmergencyCardProps) {
  const fields = fieldsFor(parent);
  const hasAnyInfo = fields.some((field) => Boolean(field.value));

  return (
    <Box
      {...boxProps}
      sx={[
        {
          maxWidth: 560,
          mx: "auto",
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: `${emergencyCardRadius}px`,
          p: 4,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box sx={{ mb: 2 }}>
        <Logo variant="full" size={22} color="mono" />
      </Box>
      <Typography variant="h4" component={headingComponent} sx={{ fontFamily: "Fraunces, serif" }}>
        Emergency info
      </Typography>
      {/* Styled like an h6, but a real heading here would skip levels
          after the page's own h1 above. */}
      <Typography variant="h6" component="p" color="text.secondary" gutterBottom>
        {parent.name}
        {parent.relation ? ` — ${parent.relation}` : ""}
      </Typography>
      <Divider sx={{ my: 2 }} />

      {hasAnyInfo ? (
        <Box component="dl" sx={{ m: 0 }}>
          {fields.map((field) =>
            field.value ? (
              <Box key={field.key} data-field={field.key} sx={{ mb: 2 }}>
                <Typography component="dt" variant="caption" sx={{ fontWeight: 600, color: "text.secondary" }}>
                  {field.label}
                </Typography>
                <Typography component="dd" variant="body1" sx={{ m: 0, whiteSpace: "pre-wrap" }}>
                  {field.value}
                </Typography>
              </Box>
            ) : null,
          )}
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary">
          No key info saved yet for {parent.name} — add it from the Parents page first.
        </Typography>
      )}

      {showFooter && (
        <>
          <Divider sx={{ my: 2 }} />
          <Typography variant="caption" color="text.secondary">
            Printed from Caretree on {new Date().toLocaleDateString()}
          </Typography>
        </>
      )}
    </Box>
  );
}

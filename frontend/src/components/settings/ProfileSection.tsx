import CheckIcon from "@mui/icons-material/Check";
import { Alert, Avatar, Box, Button, CircularProgress, Stack, TextField, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { type FormEvent, type KeyboardEvent, useRef, useState } from "react";
import { useNotify } from "../../context/NotificationContext";
import { useAccountActions } from "../../hooks/useAccountActions";
import { useBlurValidation } from "../../hooks/useBlurValidation";
import type { AuthUser, GardenHue } from "../../types";
import { friendlyAuthError } from "../../utils/authErrors";
import { GARDEN_HUES, gardenTone, onTone, userHue } from "../../utils/gardenHue";
import { initials } from "../../utils/name";
import { validateRequired } from "../../utils/validation";

const SWATCH_SIZE = 36;

// Name and avatar colour. The name is copied onto every family membership
// by the server, so the Family page shows the new one too.
export function ProfileSection({ user }: { user: AuthUser }) {
  const { updateProfile } = useAccountActions();
  const notify = useNotify();
  const mode = useTheme().palette.mode;

  const [firstName, setFirstName] = useState(user.first_name);
  const [lastName, setLastName] = useState(user.last_name);
  // What the avatar shows now: the saved choice, or the hashed default.
  const [hue, setHue] = useState<GardenHue>(userHue(user));
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const swatches = useRef<(HTMLElement | null)[]>([]);

  const { errors, bind, revalidateOnChange, validateAll } = useBlurValidation(
    { firstName, lastName },
    {
      firstName: (v) => validateRequired(v, "First name is required"),
      lastName: (v) => validateRequired(v, "Last name is required"),
    },
  );

  const dirty = firstName.trim() !== user.first_name || lastName.trim() !== user.last_name || hue !== userHue(user);
  const previewName = `${firstName} ${lastName}`.trim() || `${user.first_name} ${user.last_name}`;
  const color = gardenTone(hue, mode);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (!validateAll()) return;

    setSaving(true);
    try {
      const first = firstName.trim();
      const last = lastName.trim();
      // Only a colour that differs from the hashed default is stored, so an
      // untouched picker keeps following the default.
      const avatarColor = user.avatar_color || hue !== userHue({ id: user.id }) ? hue : null;
      await updateProfile({ first_name: first, last_name: last, avatar_color: avatarColor });
      setFirstName(first);
      setLastName(last);
      notify("Profile saved.");
    } catch (err) {
      setServerError(friendlyAuthError(err, "profile"));
    } finally {
      setSaving(false);
    }
  }

  // Radio-group keys: arrows move the choice and focus together, wrapping;
  // Home and End jump to the ends.
  function handleSwatchKey(e: KeyboardEvent<HTMLElement>, index: number) {
    const last = GARDEN_HUES.length - 1;
    let next: number;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = index === last ? 0 : index + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = index === 0 ? last : index - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else if (e.key === " " || e.key === "Enter") next = index;
    else return;
    e.preventDefault();
    setHue(GARDEN_HUES[next].hue);
    swatches.current[next]?.focus();
  }

  return (
    <Stack component="form" onSubmit={handleSubmit} noValidate spacing={3}>
      {serverError && <Alert severity="error">{serverError}</Alert>}

      <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
        <Avatar
          aria-hidden
          sx={{ width: 56, height: 56, fontSize: 20, bgcolor: color.border, color: onTone(mode) }}
        >
          {initials(previewName)}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body1" sx={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {previewName}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {user.email}
          </Typography>
        </Box>
      </Stack>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField
          label="First name"
          name="given-name"
          value={firstName}
          onChange={(e) => {
            setFirstName(e.target.value);
            revalidateOnChange("firstName", e.target.value);
          }}
          {...bind("firstName")}
          error={!!errors.firstName}
          helperText={errors.firstName}
          autoComplete="given-name"
          fullWidth
        />
        <TextField
          label="Last name"
          name="family-name"
          value={lastName}
          onChange={(e) => {
            setLastName(e.target.value);
            revalidateOnChange("lastName", e.target.value);
          }}
          {...bind("lastName")}
          error={!!errors.lastName}
          helperText={errors.lastName}
          autoComplete="family-name"
          fullWidth
        />
      </Stack>

      <Box>
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1.5 }}>
          Avatar color
        </Typography>
        <Box role="radiogroup" aria-label="Avatar color" sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
          {GARDEN_HUES.map(({ hue: option, name }, index) => {
            const selected = option === hue;
            return (
              <Box
                key={option}
                ref={(el: HTMLElement | null) => {
                  swatches.current[index] = el;
                }}
                role="radio"
                aria-checked={selected}
                aria-label={name}
                tabIndex={selected ? 0 : -1}
                onClick={() => setHue(option)}
                onKeyDown={(e) => handleSwatchKey(e, index)}
                sx={{
                  width: SWATCH_SIZE,
                  height: SWATCH_SIZE,
                  borderRadius: "50%",
                  bgcolor: gardenTone(option, mode).border,
                  color: onTone(mode),
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  // The global *:focus-visible ring (DESIGN.md › Visible
                  // focus ring) sits 2px outside the circle; round it too.
                  "&:focus-visible": { outlineOffset: 3 },
                  "&:hover": { boxShadow: (t) => `0 0 0 2px ${t.palette.divider}` },
                }}
              >
                {selected && <CheckIcon sx={{ fontSize: 20 }} aria-hidden />}
              </Box>
            );
          })}
        </Box>
      </Box>

      <Box>
        <Button
          type="submit"
          variant="contained"
          disabled={!dirty || saving}
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {saving ? "Saving…" : "Save"}
        </Button>
      </Box>
    </Stack>
  );
}

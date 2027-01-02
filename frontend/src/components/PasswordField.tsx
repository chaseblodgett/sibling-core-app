import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import { Box, IconButton, InputAdornment, TextField, Tooltip } from "@mui/material";
import type { TextFieldProps } from "@mui/material";
import { type FocusEvent, type KeyboardEvent, useState } from "react";

// `type` is owned by the show/hide toggle.
export type PasswordFieldProps = Omit<TextFieldProps, "type">;

/**
 * A password input with a show/hide toggle and a Caps Lock notice. Takes any
 * TextField prop; a helperText or error message stays on the first line and
 * the Caps Lock line follows it.
 */
export function PasswordField({
  helperText,
  onKeyDown,
  onKeyUp,
  onFocus,
  onBlur,
  slotProps,
  ...rest
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [focused, setFocused] = useState(false);

  function readCapsLock(e: KeyboardEvent<HTMLDivElement>) {
    // Some browsers and synthetic keys don't support the query.
    if (typeof e.getModifierState === "function") setCapsLock(e.getModifierState("CapsLock"));
  }

  const label = visible ? "Hide password" : "Show password";
  const showCaps = capsLock && focused;

  // Only rendered alongside `helperText` when one exists, so the field keeps
  // its normal spacing otherwise.
  const helper =
    showCaps || helperText ? (
      <>
        {helperText && <Box component="span" sx={{ display: "block" }}>{helperText}</Box>}
        {showCaps && (
          <Box
            component="span"
            role="status"
            sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "text.primary" }}
          >
            <WarningAmberOutlinedIcon sx={{ fontSize: 16, color: "warning.main" }} aria-hidden />
            Caps Lock is on
          </Box>
        )}
      </>
    ) : undefined;

  return (
    <TextField
      {...rest}
      type={visible ? "text" : "password"}
      helperText={helper}
      onKeyDown={(e) => {
        readCapsLock(e);
        onKeyDown?.(e);
      }}
      onKeyUp={(e) => {
        readCapsLock(e);
        onKeyUp?.(e);
      }}
      onFocus={(e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFocused(false);
        onBlur?.(e);
      }}
      slotProps={{
        ...slotProps,
        input: {
          ...(typeof slotProps?.input === "object" ? slotProps.input : {}),
          endAdornment: (
            <InputAdornment position="end">
              <Tooltip title={label}>
                <IconButton
                  edge="end"
                  aria-label={label}
                  aria-pressed={visible}
                  onClick={() => setVisible((v) => !v)}
                  // Keep focus (and the caret) in the input on press.
                  onMouseDown={(e) => e.preventDefault()}
                >
                  {visible ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                </IconButton>
              </Tooltip>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}

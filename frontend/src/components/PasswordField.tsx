import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import { Box, IconButton, InputAdornment, TextField, Tooltip } from "@mui/material";
import type { TextFieldProps } from "@mui/material";
import { type FocusEvent, type KeyboardEvent, useId, useState } from "react";

// `type` is owned by the show/hide toggle.
export type PasswordFieldProps = Omit<TextFieldProps, "type"> & {
  /** Id of an element that also describes the field (e.g. the strength
   *  meter's rule checklist), read after the helper text. */
  describedBy?: string;
};

/**
 * A password input with a show/hide toggle and a Caps Lock notice. Takes any
 * TextField prop; a helperText or error message stays on the first line and
 * the Caps Lock line follows it.
 */
export function PasswordField({
  id: idProp,
  describedBy,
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
  // TextField derives its helper-text id from this; an aria-describedby set
  // here replaces TextField's, so it has to name that id too.
  const generatedId = useId();
  const id = idProp ?? generatedId;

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
      id={id}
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
        ...(describedBy && {
          htmlInput: {
            ...(typeof slotProps?.htmlInput === "object" ? slotProps.htmlInput : {}),
            "aria-describedby": [helper ? `${id}-helper-text` : undefined, describedBy].filter(Boolean).join(" "),
          },
        }),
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

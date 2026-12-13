/**
 * FormTextField: an MUI TextField that can show a validation error AND a hint at once.
 *
 * MUI's TextField has a single `helperText`, so on its own it can show the error or
 * the hint, but not both. This wrapper puts both in the helper text, each in its own
 * element with a predictable id:
 *   `${id}-error`  the validation message (only while `error` is set)
 *   `${id}-hint`   the always-visible hint (only if `hint` is given)
 * and points the input's aria-describedby at whichever of them are showing, so screen
 * readers read the error first, then the hint.
 *
 * Any other TextField prop (type, value, onChange, inputRef, autoComplete...) passes
 * straight through.
 */
import { Box, TextField, type TextFieldProps } from "@mui/material";
import type { ReactNode } from "react";

type FormTextFieldProps = Omit<TextFieldProps, "error" | "helperText" | "id"> & {
  /** Links the label to the input, and is the prefix for the error and hint ids. */
  id: string;
  /** The validation message. While it's set the field is shown as invalid. */
  error?: string;
  /** Guidance that is always shown under the field, e.g. the password rules. */
  hint?: ReactNode;
};

export function FormTextField({ id, error, hint, slotProps, ...props }: FormTextFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  // e.g. "register-password-error register-password-hint", or undefined if neither.
  const describedBy =
    [error && errorId, hint && hintId].filter(Boolean).join(" ") || undefined;

  // display="block" puts the error and the hint on separate lines.
  const helperText =
    error || hint ? (
      <>
        {error && (
          <Box component="span" id={errorId} sx={{ display: "block" }}>
            {error}
          </Box>
        )}
        {hint && (
          <Box component="span" id={hintId} sx={{ display: "block" }}>
            {hint}
          </Box>
        )}
      </>
    ) : undefined;

  return (
    <TextField
      id={id}
      fullWidth
      margin="normal"
      // `error` turns the border, label and helper text red, and sets aria-invalid.
      error={!!error}
      helperText={helperText}
      {...props}
      slotProps={{
        ...slotProps,
        // Overrides TextField's default aria-describedby (its whole helper text) so
        // screen readers get exactly the error and hint elements above.
        // (This replaces any `slotProps.input` a caller passes.)
        input: { "aria-describedby": describedBy },
      }}
    />
  );
}

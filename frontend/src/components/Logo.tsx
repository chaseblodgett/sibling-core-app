import { Box, Typography } from "@mui/material";

// The brand mark (DESIGN.md "Logo & Brand Mark"): one trunk forking into
// three branches, each ending in a leaf-node — three siblings on one
// shared trunk. `color="mono"` draws everything in currentColor instead of
// pine/clay, for contexts where the surrounding CSS controls color (the
// emergency card's print stylesheet forces `color: #000` to save ink —
// see index.css's `.print-card` rule).
function Mark({ size, color }: { size: number; color: "brand" | "mono" }) {
  const branch = color === "mono" ? "currentColor" : "#4f9c73";
  const node = color === "mono" ? "currentColor" : "#d98a5f";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 58 C32 50 32 45 32 40" stroke={branch} strokeWidth="6" strokeLinecap="round" />
      <path d="M32 40 C32 34 32 29 32 23" stroke={branch} strokeWidth="5" strokeLinecap="round" />
      <path d="M32 40 C27 36 22 32 17 29" stroke={branch} strokeWidth="5" strokeLinecap="round" />
      <path d="M32 40 C37 36 42 32 47 29" stroke={branch} strokeWidth="5" strokeLinecap="round" />
      <circle cx="32" cy="19" r="5.5" fill={node} />
      <circle cx="14.5" cy="25.5" r="5.5" fill={node} />
      <circle cx="49.5" cy="25.5" r="5.5" fill={node} />
    </svg>
  );
}

interface LogoProps {
  variant?: "full" | "mark";
  size?: number;
  color?: "brand" | "mono";
}

export function Logo({ variant = "full", size = 28, color = "brand" }: LogoProps) {
  return (
    <Box
      // A px string: sx multiplies a bare `gap` number by the spacing unit.
      sx={{ display: "inline-flex", alignItems: "center", gap: `${size * 0.2}px` }}
      role={variant === "mark" ? "img" : undefined}
      aria-label={variant === "mark" ? "Caretree" : undefined}
    >
      <Mark size={size} color={color} />
      {variant === "full" && (
        <Typography
          component="span"
          sx={{
            fontFamily: "'Fraunces', 'Georgia', serif",
            fontWeight: 600,
            fontSize: size * 0.68,
            letterSpacing: "-0.02em",
            lineHeight: 1,
            color: color === "mono" ? "inherit" : "text.primary",
          }}
        >
          Caretree
        </Typography>
      )}
    </Box>
  );
}

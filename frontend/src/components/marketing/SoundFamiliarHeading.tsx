import { Typography } from "@mui/material";

interface SoundFamiliarHeadingProps {
  headingId?: string;
  captionId?: string;
}

/**
 * SoundFamiliar's heading and the line under it. In a file of its own so
 * MarketingPage can show them before the section's own chunk arrives.
 */
export function SoundFamiliarHeading({ headingId, captionId }: SoundFamiliarHeadingProps) {
  return (
    <>
      <Typography id={headingId} variant="h2" sx={{ fontSize: { xs: 28, md: 42, lg: 48 }, mb: 1 }}>
        Sound familiar?
      </Typography>
      <Typography id={captionId} sx={{ color: "text.secondary" }}>
        A real group chat, on a bad week.
      </Typography>
    </>
  );
}

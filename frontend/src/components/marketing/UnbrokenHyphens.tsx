import { Box } from "@mui/material";

/** Text whose hyphenated words stay on one line. The characters don't change, so it still reads and copies as written. */
export function UnbrokenHyphens({ text }: { text: string }) {
  // The capture group puts the hyphenated words at the odd indexes.
  return text.split(/(\w+(?:-\w+)+)/).map((part, i) =>
    i % 2 === 1 ? (
      <Box component="span" key={i} sx={{ whiteSpace: "nowrap" }}>
        {part}
      </Box>
    ) : (
      part
    ),
  );
}

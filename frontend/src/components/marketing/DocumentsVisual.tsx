import { Box, Chip, List, ListItem, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useState } from "react";
import { elevationShadow } from "../../theme/elevation";
import { DocumentIcon } from "../../theme/icons";
import { cardRadius } from "../../theme/theme";
import { useMarketingPalette } from "./marketingPalette";
import { buildMarshDocuments } from "./marshDocuments";
import type { MarshDocument } from "./marshDocuments";
import { marshSiblings } from "./marshShared";
import { pxTypeSx } from "./pxType";

// In the app's own order: newest first.
const DOCUMENT_IDS = [
  "marsh-document-power-of-attorney",
  "marsh-document-emergency-contacts",
  "marsh-document-home-safety-assessment",
  "marsh-document-discharge-summary",
  "marsh-document-insurance-card",
];
const OPEN_DOCUMENT_ID = "marsh-document-discharge-summary";

// Where a file name needs the icon's space to stay on one line.
const narrowPhone = "@media (max-width: 374.95px)";
// Where the open page fits beside the list instead of under it.
const sideBySide = "@media (min-width: 680px) and (max-width: 899.95px), (min-width: 1200px)";

/** The Marsh family's files in a folder, with one of them open on top. */
export function DocumentsVisual() {
  const theme = useTheme();
  const palette = useMarketingPalette(theme.palette.mode);
  const [documents] = useState(() => {
    const all = buildMarshDocuments(new Date());
    return DOCUMENT_IDS.map((id) => all.find((document) => document.id === id)!);
  });

  return (
    <Box
      role="group"
      aria-label="Preview: the Marsh family's documents"
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
        height: "100%",
        [sideBySide]: { flexDirection: "row", gap: 1 },
        // The folder. The open page sticks out of it.
        position: "relative",
        zIndex: 0,
        "&::before": {
          content: '""',
          position: "absolute",
          inset: "0 0 32px",
          zIndex: -1,
          bgcolor: palette.dustyBlue.bg,
          borderRadius: `${cardRadius}px`,
          [sideBySide]: { inset: "32px 0" },
        },
        ...pxTypeSx,
      }}
    >
      <List sx={{ width: "100%", p: 1.5, [narrowPhone]: { px: 0.5 }, [sideBySide]: { width: "auto", flexShrink: 0, pr: 0 } }}>
        {documents.map((document) => (
          <FileRow key={document.id} document={document} open={document.id === OPEN_DOCUMENT_ID} />
        ))}
      </List>
      <Page {...documents.find(({ id }) => id === OPEN_DOCUMENT_ID)!} />
    </Box>
  );
}

function FileRow({ document, open }: { document: MarshDocument; open: boolean }) {
  const palette = useMarketingPalette(useTheme().palette.mode);
  const uploader = marshSiblings.find(({ id }) => id === document.uploaded_by)!;

  return (
    <ListItem
      sx={{
        alignItems: "flex-start",
        gap: 1.25,
        p: 1.25,
        borderRadius: "10px",
        [narrowPhone]: { px: 1 },
        // Beside the open page, its row runs on underneath it.
        ...(open && { width: "auto", bgcolor: "background.paper", [sideBySide]: { mr: -3 } }),
      }}
    >
      <DocumentIcon sx={{ mt: "-1px", color: palette.dustyBlue.border, [narrowPhone]: { display: "none" } }} />
      <div>
        <Typography sx={{ fontSize: 14, fontWeight: 500, lineHeight: 1.5 }}>{document.file_name}</Typography>
        <Stack direction="row" sx={{ alignItems: "center", flexWrap: "wrap", columnGap: 1, rowGap: 0.5, mt: 0.5 }}>
          <Chip label={document.category} size="small" variant="outlined" />
          <Typography sx={{ fontSize: 13, color: "text.secondary" }}>Uploaded by {uploader.fullName}</Typography>
        </Stack>
      </div>
    </ListItem>
  );
}

function Page({ title, bodyLines }: MarshDocument) {
  const mode = useTheme().palette.mode;

  return (
    <Box
      sx={{
        width: "84%",
        maxWidth: 400,
        px: { xs: 3, sm: 4 },
        pt: { xs: 3, sm: 4 },
        pb: 6,
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        borderRadius: "4px",
        boxShadow: elevationShadow(mode, 2),
        flexGrow: 1,
        zIndex: 1,
        [sideBySide]: { alignSelf: "stretch", width: "auto", maxWidth: "none", mr: 2.5, px: 3, pt: 5 },
      }}
    >
      <Typography sx={{ fontSize: 18, fontWeight: 600, lineHeight: 1.3, textWrap: "balance" }}>{title}</Typography>
      {bodyLines.map((line) => (
        <Typography key={line} sx={{ mt: 1.5, fontSize: 14, lineHeight: 1.5 }}>
          {line}
        </Typography>
      ))}
    </Box>
  );
}

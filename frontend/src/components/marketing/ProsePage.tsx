import { Box, Container, Typography } from "@mui/material";
import type { ReactNode } from "react";

const PROSE_COLUMN_WIDTH = 680;

export const proseBodySx = { color: "text.secondary", lineHeight: 1.65, textWrap: "pretty" } as const;

/** The centred reading column. Exported for loose blocks outside a `ProseSection`. */
export function ProseColumn({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        // A flex child with auto side margins shrinks to its content without this.
        width: "100%",
        maxWidth: PROSE_COLUMN_WIDTH,
        mx: "auto",
      }}
    >
      {children}
    </Box>
  );
}

interface ProsePageUpdated {
  label: string;
  dateTime: string;
}

interface ProsePageProps {
  title: string;
  updated?: ProsePageUpdated;
  intro?: string;
  children: ReactNode;
}

/** The shell for long public pages. `children` can be wider than the title's column. */
export function ProsePage({ title, updated, intro, children }: ProsePageProps) {
  return (
    <Box component="article" sx={{ py: { xs: 8, md: 10 } }}>
      <Container sx={{ maxWidth: 1200 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 6, md: 7 } }}>
          <ProseColumn>
            <Typography variant="h1" sx={{ fontSize: { xs: 36, md: 48 }, textWrap: "balance" }}>
              {title}
            </Typography>
            {intro && (
              <Typography sx={{ mt: 3, fontSize: 18, lineHeight: 1.6, color: "text.secondary", textWrap: "pretty" }}>
                {intro}
              </Typography>
            )}
            {updated && (
              <Typography sx={{ mt: 2, color: "text.secondary" }}>
                Last updated <time dateTime={updated.dateTime}>{updated.label}</time>
              </Typography>
            )}
          </ProseColumn>

          {children}
        </Box>
      </Container>
    </Box>
  );
}

interface ProseSectionProps {
  title: string;
  children: ReactNode;
}

export function ProseSection({ title, children }: ProseSectionProps) {
  return (
    <ProseColumn>
      <Typography variant="h2" sx={{ fontSize: 22, mb: 1.5 }}>
        {title}
      </Typography>
      {children}
    </ProseColumn>
  );
}

/** A bulleted list whose items each open with a `Lead`. */
export function ProseList({ children }: { children: ReactNode }) {
  return (
    <Box component="ul" sx={{ ...proseBodySx, pl: 3, m: 0, display: "flex", flexDirection: "column", gap: 1.5 }}>
      {children}
    </Box>
  );
}

export function Lead({ children }: { children: ReactNode }) {
  return (
    <Box component="span" sx={{ fontWeight: 600, color: "text.primary" }}>
      {children}
    </Box>
  );
}

import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { Box, Container, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useId, useState } from "react";
import type { ReactNode } from "react";
import { DocumentIcon, ExpenseIcon, TaskIcon } from "../../theme/icons";
import { cardRadius, tabularNums } from "../../theme/theme";
import { formatCents } from "../../utils/currency";
import { formatDueDate } from "../../utils/dates";
import { firstName } from "../../utils/name";
import { useMarketingPalette } from "./marketingPalette";
import { buildMarshDocuments } from "./marshDocuments";
import { buildMarshExpenses } from "./marshExpenses";
import { buildMarshTasks } from "./marshTasks";
import { marshSiblings, withSiblingColors } from "./marshShared";
import { ScrollReveal } from "./ScrollReveal";

// Fixed, so every numeral and the line through them share one column.
const GUTTER = 32;
// The gap the line leaves above and below each numeral.
const NUMERAL_GAP = 0.5;

interface Step {
  title: string;
  body: string;
  visual: ReactNode;
}

/**
 * The three steps to a shared family, as one numbered list. A hairline runs
 * from the first numeral to the last, broken only around each digit.
 */
export function HowItWorks() {
  const headingId = useId();
  const steps: Step[] = [
    {
      title: "Create your family.",
      body: "Start a family in Caretree and get a short invite code to share.",
      visual: <InviteCodeVisual />,
    },
    {
      title: "Invite your siblings.",
      body: "Share the code. Each sibling signs up and joins with it in under a minute.",
      visual: <JoiningVisual />,
    },
    {
      title: "Coordinate for real.",
      body: "Tasks, expenses, and documents live together, instead of spread across three group chats.",
      visual: <CoordinateVisual />,
    },
  ];

  return (
    <Box component="section" id="how-it-works" aria-labelledby={headingId} sx={{ py: { xs: 8, md: 10 } }}>
      <Container sx={{ maxWidth: 1200 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 2fr)" },
            columnGap: { md: 6, lg: 8 },
          }}
        >
          <Typography id={headingId} variant="h2" sx={{ fontSize: { xs: 28, md: 36 }, textWrap: "balance" }}>
            Getting started takes minutes
          </Typography>

          <Box
            component="ol"
            // Safari drops the list role along with the markers.
            role="list"
            sx={{ listStyle: "none", m: 0, p: 0, mt: { xs: 5, md: 0 } }}
          >
            {steps.map((step, index) => (
              <Box
                component="li"
                key={step.title}
                sx={{
                  position: "relative",
                  display: "grid",
                  gridTemplateColumns: `${GUTTER}px minmax(0, 1fr)`,
                  columnGap: 2.5,
                  // The numeral sits on its title's baseline.
                  alignItems: "baseline",
                  // Padding rather than a gap, so the line runs through it.
                  ...(index < steps.length - 1 && { pb: { xs: 5, md: 6 } }),
                }}
              >
                {index < steps.length - 1 && (
                  <Box
                    aria-hidden
                    sx={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      left: GUTTER / 2,
                      width: "1px",
                      bgcolor: "divider",
                      transform: "translateX(-50%)",
                    }}
                  />
                )}

                {/* The page's own ground, to break the line around the numeral. */}
                <Box aria-hidden sx={{ position: "relative", zIndex: 1, bgcolor: "background.default", py: NUMERAL_GAP }}>
                  <Box sx={{ height: { xs: 24, md: 28 }, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Typography
                      component="span"
                      sx={{
                        fontFamily: "'Fraunces', 'Georgia', serif",
                        fontOpticalSizing: "auto",
                        fontSize: { xs: 24, md: 28 },
                        fontWeight: 600,
                        lineHeight: 1,
                        color: "text.primary",
                      }}
                    >
                      {index + 1}
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "minmax(0, 5fr) minmax(0, 7fr)" },
                    columnGap: { lg: 5 },
                    rowGap: 2.5,
                    alignItems: "start",
                  }}
                >
                  <Box>
                    <Typography variant="h3" component="h3" sx={{ fontSize: 19 }}>
                      {step.title}
                    </Typography>
                    <Typography sx={{ mt: 1, color: "text.secondary", textWrap: "pretty" }}>{step.body}</Typography>
                  </Box>
                  <ScrollReveal>
                    <Box>{step.visual}</Box>
                  </ScrollReveal>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

function InviteCodeVisual() {
  return (
    <Box role="group" aria-label="Invite code, 38APY4NB">
      <Typography variant="caption" sx={{ display: "block", color: "text.secondary", mb: 0.5 }}>
        Invite code
      </Typography>
      <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
        <Typography component="span" sx={{ fontSize: { xs: 24, md: 28 }, fontWeight: 600, letterSpacing: "0.08em", ...tabularNums }}>
          38APY4NB
        </Typography>
        <ContentCopyIcon aria-hidden sx={{ fontSize: { xs: 20, md: 22 }, color: "text.secondary" }} />
      </Stack>
    </Box>
  );
}

function JoiningVisual() {
  const mode = useTheme().palette.mode;
  const siblings = withSiblingColors(marshSiblings, mode);

  return (
    <Stack
      role="group"
      aria-label="Daniel, Sarah, and Kevin Marsh, joined"
      direction="row"
      sx={{
        flexWrap: "wrap",
        columnGap: { xs: 1.75, sm: 3 },
        rowGap: 1.5,
      }}
    >
      {siblings.map((sibling) => (
        <Stack key={sibling.id} direction="row" sx={{ alignItems: "center", gap: { xs: 0.75, sm: 1.25 } }}>
          <Box
            aria-hidden
            sx={{
              width: { xs: 32, sm: 40 },
              height: { xs: 32, sm: 40 },
              flexShrink: 0,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              bgcolor: sibling.color.bg,
              color: sibling.color.text,
              fontSize: { xs: 14, sm: 16 },
              fontWeight: 600,
            }}
          >
            {sibling.fullName.charAt(0)}
          </Box>
          <Typography sx={{ fontSize: { xs: 14, sm: 15 }, fontWeight: 500, whiteSpace: "nowrap" }}>
            {firstName(sibling.fullName)}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

// Records the chat section doesn't show, with titles short enough for one
// line. A narrow row drops its detail to a second line, and never cuts off
// the title: the document's has to keep its SAMPLE label.
function CoordinateVisual() {
  const mode = useTheme().palette.mode;
  const palette = useMarketingPalette(mode);
  const [{ task, expense, doc }] = useState(() => buildRecords(new Date()));

  const rows = [
    {
      icon: <TaskIcon fontSize="small" />,
      color: palette.clay,
      title: task.title,
      detail: formatDueDate(task.due_date!),
    },
    {
      icon: <ExpenseIcon fontSize="small" />,
      color: palette.sage,
      title: expense.description,
      detail: formatCents(expense.amount_cents, expense.currency),
    },
    {
      icon: <DocumentIcon fontSize="small" />,
      color: palette.dustyBlue,
      title: doc.title,
      detail: doc.category,
    },
  ];

  return (
    <Box
      role="group"
      aria-label="A task, an expense, and a document in Caretree"
      sx={{ border: 1, borderColor: "divider", borderRadius: `${cardRadius}px`, overflow: "hidden" }}
    >
      {rows.map((row, index) => (
        <Box
          key={row.title}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            px: 1.5,
            py: 1.1,
            ...(index > 0 && { borderTop: 1, borderColor: "divider" }),
          }}
        >
          <Box
            aria-hidden
            sx={{
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
              width: 28,
              height: 28,
              borderRadius: "8px",
              bgcolor: row.color.bg,
              color: row.color.text,
              "& svg": { fontSize: 16 },
            }}
          >
            {row.icon}
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 1.5, rowGap: 0.25, flexGrow: 1, minWidth: 0 }}>
            <Typography
              sx={{
                flexGrow: 1,
                flexBasis: 0,
                minWidth: 120,
                fontSize: 14,
                fontWeight: 500,
                lineHeight: 1.3,
              }}
            >
              {row.title}
            </Typography>
            <Typography sx={{ flexShrink: 0, ml: "auto", fontSize: 13, color: "text.secondary", whiteSpace: "nowrap", ...tabularNums }}>
              {row.detail}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function buildRecords(now: Date) {
  return {
    task: buildMarshTasks(now).find(({ id }) => id === "marsh-task-grocery-delivery")!,
    doc: buildMarshDocuments(now).find(({ id }) => id === "marsh-document-home-safety-assessment")!,
    ...buildMarshExpenses(now).find(({ expense }) => expense.id === "marsh-expense-groceries-weekly-run")!,
  };
}

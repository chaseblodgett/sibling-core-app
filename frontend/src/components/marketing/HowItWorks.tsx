import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { Box, Container, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useId, useState } from "react";
import type { ReactNode } from "react";
import { DocumentIcon, ExpenseIcon, TaskIcon } from "../../theme/icons";
import { cardRadius, tabularNums } from "../../theme/theme";
import { formatCents } from "../../utils/currency";
import { formatDueDate, isOverdue } from "../../utils/dates";
import { firstName } from "../../utils/name";
import { useMarketingPalette } from "./marketingPalette";
import { buildMarshDocuments } from "./marshDocuments";
import { buildMarshExpenses } from "./marshExpenses";
import { buildMarshTasks } from "./marshTasks";
import { marshSiblings, withSiblingColors } from "./marshShared";
import { ScrollReveal } from "./ScrollReveal";

// The numeral column: fixed so every step's number (and the hairline
// through it) lines up in one place regardless of how long a step's own
// text runs.
const GUTTER = 32;
// The small breathing room the line leaves above and below each numeral
// (top + bottom padding on its mask box) — not the space between steps,
// which the line now runs straight through.
const NUMERAL_GAP = 0.5;

interface Step {
  title: string;
  body: string;
  visual: ReactNode;
}

/**
 * "Getting started takes minutes" — the h2 alone in a narrower left
 * column from `md`, the three steps as one list beside it (heading then
 * list below `md`). One hairline runs down the steps' shared numeral
 * column from the first numeral to the third, through the space between
 * steps as much as past each one — broken only by a small, equal gap
 * right around each digit — a path, not three circles joined by a pine
 * gradient. The numeral sits on its own step's title's own baseline (CSS
 * grid's own baseline alignment, not a hand-tuned offset), and the line
 * itself is a separate element the full height of its step, so the two
 * can move independently. Each step's own visual sits beside its text
 * from `lg`, below it otherwise, all three sharing one left edge and
 * width so they read as one list, not a row of equal cards. Nothing in a
 * step's visual is interactive.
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
          <Typography id={headingId} variant="h2" sx={{ fontSize: { xs: 28, md: 36 } }}>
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
                  // Baseline-aligns the numeral cell with the content
                  // cell's own first baseline (the title's), at every
                  // width, instead of a hand-tuned vertical offset.
                  alignItems: "baseline",
                  // The space before the NEXT step, folded into this
                  // step's own box (padding, not a margin outside it) so
                  // the line below — sized to this same box — runs
                  // through that space instead of stopping short of it.
                  ...(index < steps.length - 1 && { pb: { xs: 5, md: 6 } }),
                }}
              >
                {/* The line itself: independent of the numeral's own
                    cell (which only needs to be as tall as the digit),
                    sized to this whole step's rendered height — content,
                    visual, and the padding above — so its length is
                    never a guessed, fixed number. Absent after the last
                    step, so the path ends at its numeral. */}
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

                {/* Painted over the line in the page's own ground colour,
                    so the numeral reads as a small, even gap in the path
                    rather than a circle sitting on top of it. The glyph
                    sits in its own fixed-height, flex-centred box — a
                    plain CSS line-height on the digit itself isn't exact
                    across fonts, so centring it this way is what keeps
                    the padding around it (and so the gap) even on both
                    sides, rather than leaning on font metrics. */}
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
                    <Typography sx={{ mt: 1, color: "text.secondary" }}>{step.body}</Typography>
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

// Step 1 — the code at a size that makes it the step's own hero, the
// same label FamilyPage's own invite-code field uses. Inter, not
// monospace: Caretree only has the two typefaces, and the app's own
// field isn't monospace either.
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

// Step 2 — the three Marsh siblings as people who've joined, the way
// FamilyPage's own member list pairs an avatar with a name: no code here,
// that's step 1's picture, not this one's.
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

// Step 3 — a task, an expense, and a document the chat section never
// shows (that one resolves to Refill metformin, the endocrinologist
// copay, and the insurance card), each a short seed title so it stays on
// one line at the visual's usual width. Never an ellipsis: where a row
// is too narrow for both, the detail drops to its own line below the
// title first; if the title alone still doesn't fit, it wraps rather
// than being cut off — "SAMPLE" on the document's own label has to stay
// readable. This is the one visual of the three with a full card — the
// other two are quiet, unboxed text.
function CoordinateVisual() {
  const mode = useTheme().palette.mode;
  const palette = useMarketingPalette(mode);
  const [{ task, expense, doc }] = useState(() => buildRecords(new Date()));

  const rows = [
    {
      icon: <TaskIcon fontSize="small" />,
      color: palette.clay,
      title: task.title,
      detail:
        task.status !== "done" && isOverdue(task.due_date!)
          ? `${formatDueDate(task.due_date!)} · overdue`
          : formatDueDate(task.due_date!),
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

// None of these three appear in the group-chat section's own resolved
// list (Refill metformin, the endocrinologist copay, the insurance
// card) — a different task, expense, and document from the same seed.
function buildRecords(now: Date) {
  return {
    task: buildMarshTasks(now).find(({ id }) => id === "marsh-task-setup-shower-chair")!,
    doc: buildMarshDocuments(now).find(({ id }) => id === "marsh-document-home-safety-assessment")!,
    ...buildMarshExpenses(now).find(({ expense }) => expense.id === "marsh-expense-groceries-weekly-run")!,
  };
}

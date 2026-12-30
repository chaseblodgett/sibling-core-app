import { Box, Chip, Paper, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useState } from "react";
import type { ReactNode, RefObject } from "react";
import { elevationShadow } from "../../theme/elevation";
import { DocumentIcon, ExpenseIcon, RepeatIcon, TaskIcon } from "../../theme/icons";
import { chatTimeline, cssTransition, motionDuration } from "../../theme/motion";
import { tabularNums } from "../../theme/theme";
import { formatCents } from "../../utils/currency";
import { formatDueDate, isOverdue } from "../../utils/dates";
import { firstName } from "../../utils/name";
import { useMarketingPalette } from "./marketingPalette";
import { buildMarshDocuments } from "./marshDocuments";
import { buildMarshExpenses } from "./marshExpenses";
import { marshSiblings, withSiblingColors } from "./marshShared";
import { buildMarshTasks } from "./marshTasks";
import { SiblingAvatar } from "./SiblingAvatar";
import { ROW_KINDS } from "./useTravel";
import type { RowKind, TravelRefs } from "./useTravel";

interface RowContent {
  icon: ReactNode;
  /** The feature's garden colour. */
  color: { bg: string; text: string };
  title: string;
  details: ReactNode;
  /** At the end of the row. */
  aside?: ReactNode;
}

interface CaretreeListProps {
  /** Whether it shares a stage with the chat. If not, nothing animates. */
  staged: boolean;
  /** Whether there's room for the bigger size. */
  large: boolean;
  /** Whether the chat has turned into this list. */
  shown: boolean;
  travelRefs: RefObject<TravelRefs>;
}

/** What three of the group chat's messages come to in Caretree. */
export function CaretreeList({ staged, large, shown, travelRefs }: CaretreeListProps) {
  const mode = useTheme().palette.mode;
  const palette = useMarketingPalette(mode);
  const siblings = withSiblingColors(marshSiblings, mode);
  const [{ task, document, expense, splits }] = useState(() => buildRecords(new Date()));
  const sibling = (id: string) => siblings.find((candidate) => candidate.id === id)!;
  const siblingName = (id: string) => firstName(sibling(id).fullName);
  const unsettled = splits.find((split) => !split.settled)!;

  const rows: Record<RowKind, RowContent> = {
    task: {
      icon: <TaskIcon />,
      color: palette.clay,
      title: task.title,
      details: (
        <>
          <Chip
            label={formatDueDate(task.due_date!)}
            size="small"
            color={isOverdue(task.due_date!) ? "error" : "default"}
            variant="outlined"
            sx={tabularNums}
          />
          <Chip icon={<RepeatIcon />} label={task.recurrence_rule} size="small" variant="outlined" />
        </>
      ),
      aside: <SiblingAvatar sibling={sibling(task.assignee_id!)} labelled large={large} />,
    },
    document: {
      icon: <DocumentIcon />,
      color: palette.dustyBlue,
      title: document.title,
      details: `Uploaded by ${siblingName(document.uploaded_by)}`,
    },
    expense: {
      icon: <ExpenseIcon />,
      color: palette.sage,
      title: expense.description,
      details: (
        <>
          Paid by {siblingName(expense.paid_by)}
          <Chip
            label={`${siblingName(unsettled.member_id)} owes ${formatCents(unsettled.share_cents, expense.currency)}`}
            size="small"
            variant="outlined"
            sx={tabularNums}
          />
        </>
      ),
      aside: (
        <Typography sx={{ ...tabularNums, fontSize: large ? 18 : 16, fontWeight: 600 }}>
          {formatCents(expense.amount_cents, expense.currency)}
        </Typography>
      ),
    },
  };

  return (
    <Paper
      component="ul"
      // Safari drops the list role along with the markers.
      role="list"
      aria-label="The same week in Caretree"
      sx={{
        listStyle: "none",
        m: 0,
        p: 0,
        border: 1,
        borderColor: "divider",
        // On phones it starts right where the chat did, under the heading.
        alignSelf: { xs: "start", md: "center" },
        boxShadow: elevationShadow(mode, 1),
        opacity: shown ? 1 : 0,
        ...(staged &&
          cssTransition({ opacity: shown ? [motionDuration.base, motionDuration.base] : [motionDuration.base] })),
      }}
    >
      {ROW_KINDS.map((kind, index) => {
        const { icon, color, title, details, aside } = rows[kind];
        return (
          <Box
            component="li"
            key={kind}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              px: large ? 3 : { xs: 1.5, sm: 2 },
              py: large ? 3 : 2,
              "&:not(:first-of-type)": { borderTop: 1, borderColor: "divider" },
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexGrow: 1,
                minWidth: 0,
                alignItems: "center",
                gap: large ? 2 : 1.5,
                opacity: shown ? 1 : 0,
                ...(staged &&
                  cssTransition({
                    opacity: shown
                      ? [motionDuration.base, chatTimeline.row + index * chatTimeline.stagger]
                      : [motionDuration.fast],
                  })),
              }}
            >
              <Box
                aria-hidden
                sx={{
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                  width: large ? 48 : 36,
                  height: large ? 48 : 36,
                  borderRadius: "10px",
                  bgcolor: color.bg,
                  color: color.text,
                  "& svg": { fontSize: large ? 26 : 20 },
                }}
              >
                {icon}
              </Box>
              <Box
                ref={(element: HTMLElement | null) => {
                  travelRefs.current[kind].to = element;
                }}
                sx={{ flexGrow: 1, minWidth: 0 }}
              >
                <Typography sx={{ fontSize: large ? 18 : { xs: 14, md: 16 }, fontWeight: 500, lineHeight: 1.4 }}>{title}</Typography>
                <Typography
                  component="div"
                  variant="body2"
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: 1,
                    mt: large ? 0.75 : 0.5,
                    fontSize: large ? 16 : 14,
                    color: "text.secondary",
                    ...(large && { "& .MuiChip-root": { height: 28, fontSize: 14 } }),
                  }}
                >
                  {details}
                </Typography>
              </Box>
              {aside}
            </Box>
          </Box>
        );
      })}
    </Paper>
  );
}

// The same records the demo account holds.
function buildRecords(now: Date) {
  return {
    task: buildMarshTasks(now).find(({ id }) => id === "marsh-task-refill-metformin")!,
    document: buildMarshDocuments(now).find(({ id }) => id === "marsh-document-insurance-card")!,
    ...buildMarshExpenses(now).find(({ expense }) => expense.id === "marsh-expense-endocrinologist-copay")!,
  };
}

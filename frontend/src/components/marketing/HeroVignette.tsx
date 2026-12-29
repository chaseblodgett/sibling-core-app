import { Avatar, Box, Checkbox, Chip, IconButton, List, ListItem, Paper, Stack, Tooltip, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { useEffect, useId, useState } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { elevationShadow } from "../../theme/elevation";
import { PauseIcon, PlayIcon } from "../../theme/icons";
import { motionDuration, motionEase, pop, withReducedMotion } from "../../theme/motion";
import { cardRadius, tabularNums } from "../../theme/theme";
import type { ActivityEntry, Task } from "../../types";
import { formatCents } from "../../utils/currency";
import { formatDueDate, isOverdue } from "../../utils/dates";
import { familyColorMap } from "../../utils/familyColor";
import type { FamilyColor } from "../../utils/familyColor";
import { firstName } from "../../utils/name";
import { ActivityItem } from "../ActivityFeed";
import { FamilySection } from "../FamilySection";
import { buildMarshFixture } from "./marshFixture";
import type { ExpenseWithSplits, MarshSibling } from "./marshFixture";
import { useVignetteLoop } from "./useVignetteLoop";
import { smallPhone, VignetteFrame } from "./VignetteFrame";

interface PreviewSibling extends MarshSibling {
  color: FamilyColor;
}

// CSS transitions rather than variants for the moves that go both ways, so
// a change of the reduced-motion setting takes effect at once.
function transition(properties: Record<string, [seconds: number, delay?: number]>) {
  const ease = `cubic-bezier(${motionEase.out.join(", ")})`;
  return {
    "@media (prefers-reduced-motion: no-preference)": {
      transition: Object.entries(properties)
        .map(([property, [seconds, delay = 0]]) => `${property} ${seconds}s ${ease} ${delay}s`)
        .join(", "),
    },
  };
}

/**
 * The marketing hero's preview: the demo's Marsh family, playing one short
 * loop. Visitors can check tasks themselves at any point.
 */
export function HeroVignette() {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const reducedMotion = usePrefersReducedMotion();
  const loop = useVignetteLoop(reducedMotion);
  const [fixture] = useState(() => buildMarshFixture(new Date()));
  const { family, tasks } = fixture;

  // Only the tasks the visitor has toggled. An entry here wins over the
  // loop for good, so the loop never undoes a visitor's click.
  const [visitorDone, setVisitorDone] = useState<Record<string, boolean>>({});
  const isDone = (task: Task) => visitorDone[task.id] ?? (task === tasks[0] && loop.hasReached("taskDone"));
  const hasPopped = (task: Task) => visitorDone[task.id] ?? (task === tasks[0] && loop.hasReached("avatarPop"));
  const openTaskCount = fixture.openTaskCount - tasks.filter(isDone).length;

  const familyColor = familyColorMap([family], mode).get(family.id)!;
  // By position, so the three always differ.
  const siblingColors = familyColorMap(fixture.siblings, mode);
  const siblings = fixture.siblings.map((sibling) => ({ ...sibling, color: siblingColors.get(sibling.id)! }));
  const pauseLabel = loop.pausedByVisitor ? "Play preview" : "Pause preview";

  return (
    <Box role="group" aria-label="Product preview: the Marsh family" {...loop.frameProps}>
      <VignetteFrame
        action={
          !reducedMotion && (
            <Tooltip title={pauseLabel}>
              <IconButton
                aria-label={pauseLabel}
                onClick={loop.togglePaused}
                sx={{
                  width: 36,
                  height: 36,
                  color: "text.secondary",
                  // Swapping the icon under the pointer would otherwise count
                  // as the pointer entering, and pause the loop again.
                  "& svg": { pointerEvents: "none" },
                }}
              >
                {loop.pausedByVisitor ? <PlayIcon fontSize="small" /> : <PauseIcon fontSize="small" />}
              </IconButton>
            </Tooltip>
          )
        }
      >
        <FamilySection
          family={family}
          color={familyColor}
          titleComponent="p"
          highContrastAvatar
          action={
            <Typography variant="body2" sx={{ color: familyColor.text }}>
              Open tasks{" "}
              <Box component="span" sx={{ ...tabularNums, ml: 0.5, fontWeight: 600 }}>
                {openTaskCount}
              </Box>
            </Typography>
          }
        >
          <List sx={{ py: 0.5 }}>
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                assignee={siblings.find((sibling) => sibling.id === task.assignee_id)!}
                done={isDone(task)}
                popped={hasPopped(task)}
                onToggle={(done) => setVisitorDone((prev) => ({ ...prev, [task.id]: done }))}
                reducedMotion={reducedMotion}
              />
            ))}
          </List>
        </FamilySection>
        <ExpenseSlot
          initial={fixture.initialExpense}
          incoming={fixture.incomingExpense}
          siblings={siblings}
          showIncoming={loop.hasReached("expense")}
          reducedMotion={reducedMotion}
        />
        <ActivitySlot
          // It happens in front of the visitor, so it's always "just now",
          // even when the page has been open for an hour.
          incoming={{ ...fixture.newActivity, created_at: new Date().toISOString() }}
          earlier={fixture.earlierActivity}
          showIncoming={loop.hasReached("activity")}
        />
      </VignetteFrame>
    </Box>
  );
}

interface TaskRowProps {
  task: Task;
  assignee: PreviewSibling;
  done: boolean;
  /** Pops the assignee's avatar when it turns true. */
  popped: boolean;
  onToggle: (done: boolean) => void;
  reducedMotion: boolean;
}

function TaskRow({ task, assignee, done, popped, onToggle, reducedMotion }: TaskRowProps) {
  const checkboxId = useId();

  return (
    <ListItem disablePadding sx={{ minHeight: 44, pl: 1, pr: 2, gap: 1, [smallPhone]: { py: 0.5, pr: 1, gap: 0.5 } }}>
      <Checkbox id={checkboxId} checked={done} onChange={(event) => onToggle(event.target.checked)} />
      <Typography
        component="label"
        htmlFor={checkboxId}
        variant="body2"
        sx={{ flexGrow: 1, minWidth: 0, lineHeight: 1.35, cursor: "pointer" }}
      >
        {/* The strike is a 1px background grown from left to right, because
            a text-decoration can't be animated. On an inline element it
            follows the text onto a second line. */}
        <Box
          component="span"
          sx={{
            color: done ? "text.secondary" : "text.primary",
            background: "linear-gradient(currentColor, currentColor) no-repeat 0 55%",
            backgroundSize: done ? "100% 1px" : "0% 1px",
            ...transition({ color: [motionDuration.slow], "background-size": [motionDuration.slow] }),
          }}
        >
          {task.title}
        </Box>
      </Typography>
      {task.due_date && (
        <Chip
          label={formatDueDate(task.due_date)}
          size="small"
          color={!done && isOverdue(task.due_date) ? "error" : "default"}
          variant="outlined"
          sx={tabularNums}
        />
      )}
      <motion.div initial={false} animate={popped ? "active" : "rest"} variants={withReducedMotion(pop, reducedMotion)}>
        <SiblingAvatar sibling={assignee} labelled />
      </motion.div>
    </ListItem>
  );
}

interface SiblingAvatarProps {
  sibling: PreviewSibling;
  /** Set when no name is written next to the avatar. */
  labelled?: boolean;
}

function SiblingAvatar({ sibling, labelled = false }: SiblingAvatarProps) {
  return (
    <Avatar
      {...(labelled ? { role: "img", "aria-label": sibling.fullName } : { "aria-hidden": true })}
      sx={{ width: 28, height: 28, bgcolor: sibling.color.bg, color: sibling.color.text, fontSize: 13, fontWeight: 600 }}
    >
      {sibling.fullName.charAt(0)}
    </Avatar>
  );
}

interface ExpenseSlotProps {
  initial: ExpenseWithSplits;
  incoming: ExpenseWithSplits;
  siblings: PreviewSibling[];
  showIncoming: boolean;
  reducedMotion: boolean;
}

// Both cards are always there, in one grid cell, so the slot is as tall as
// the taller one at any width. The incoming card slides up over the other,
// and back down on the reset.
function ExpenseSlot({ initial, incoming, siblings, showIncoming, reducedMotion }: ExpenseSlotProps) {
  const theme = useTheme();
  const progress = useMotionValue(showIncoming && reducedMotion ? 1 : 0);

  useEffect(() => {
    // Leaves the amounts alone while the card slides away.
    if (!showIncoming) return;
    if (reducedMotion) {
      progress.set(1);
      return;
    }
    progress.set(0);
    const controls = animate(progress, 1, { duration: motionDuration.count, ease: motionEase.out });
    return () => controls.stop();
  }, [showIncoming, reducedMotion, progress]);

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        flexShrink: 0,
        overflow: "hidden",
        borderRadius: `${cardRadius}px`,
        "& > *": { gridArea: "1 / 1" },
      }}
    >
      <Box aria-hidden={showIncoming}>
        <ExpenseCard {...initial} siblings={siblings} />
      </Box>
      <Box
        aria-hidden={!showIncoming}
        sx={{
          position: "relative",
          borderRadius: `${cardRadius}px`,
          transform: showIncoming ? "none" : "translateY(100%)",
          // An edge while it moves over the other card, gone once it has
          // settled.
          boxShadow: showIncoming ? "none" : `0 0 0 1px ${theme.palette.divider}, ${elevationShadow(theme.palette.mode, 1)}`,
          // The edge would show at the bottom of the slot otherwise.
          opacity: showIncoming ? 1 : 0,
          ...transition(
            showIncoming
              ? { transform: [motionDuration.slow], "box-shadow": [motionDuration.base, motionDuration.slow] }
              : { transform: [motionDuration.slow], opacity: [0, motionDuration.slow] },
          ),
        }}
      >
        <ExpenseCard {...incoming} siblings={siblings} progress={progress} />
      </Box>
    </Box>
  );
}

interface ExpenseCardProps extends ExpenseWithSplits {
  siblings: PreviewSibling[];
  /** 0 to 1. Drives every amount on the card, so the shares always add up
   * to the total. Omit for plain amounts. */
  progress?: MotionValue<number>;
}

function ExpenseCard({ expense, splits, siblings, progress }: ExpenseCardProps) {
  const memberName = (id: string) => siblings.find((sibling) => sibling.id === id)!.fullName;
  const amount = (cents: number) =>
    progress ? (
      <CountingAmount cents={cents} currency={expense.currency} progress={progress} />
    ) : (
      formatCents(cents, expense.currency)
    );

  return (
    <Paper
      sx={{
        height: "100%",
        px: 2,
        py: 1.5,
        // When only the other card's description wraps, this keeps both sets
        // of shares on the same line.
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: "flex-start", justifyContent: "space-between" }}>
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {expense.description}
          </Typography>
          <Typography variant="caption" component="p" sx={{ color: "text.secondary" }}>
            Paid by {memberName(expense.paid_by)}
          </Typography>
        </Box>
        <Chip label={amount(expense.amount_cents)} size="small" color="primary" sx={tabularNums} />
      </Stack>
      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
        {splits.map((split) => {
          const sibling = siblings.find(({ id }) => id === split.member_id)!;
          return (
            <Stack key={split.id} direction="row" sx={{ flex: 1, alignItems: "center", gap: 1 }}>
              {/* The name next to it says the same. */}
              <Box sx={{ [smallPhone]: { display: "none" } }}>
                <SiblingAvatar sibling={sibling} />
              </Box>
              <Box>
                <Typography variant="caption" component="p" sx={{ color: "text.secondary", lineHeight: 1.3 }}>
                  {firstName(sibling.fullName)}
                </Typography>
                <Typography variant="caption" component="p" sx={{ ...tabularNums, lineHeight: 1.3, fontWeight: 500 }}>
                  {amount(split.share_cents)}
                </Typography>
              </Box>
            </Stack>
          );
        })}
      </Stack>
    </Paper>
  );
}

interface ActivitySlotProps {
  incoming: ActivityEntry;
  earlier: ActivityEntry[];
  showIncoming: boolean;
}

// The earlier lines float, so they stack below the incoming one without
// adding to the list's height. Moving the list up by its own height then
// hides exactly the incoming line and puts the earlier ones at the top,
// whatever height the text wraps to, with no layout change. The oldest
// line fades out to make room, so there are always two on show and the
// bottom edge never cuts through one.
function ActivitySlot({ incoming, earlier, showIncoming }: ActivitySlotProps) {
  const { fast, base, slow } = motionDuration;
  const [previous, oldest] = earlier;
  const float = { float: "left", clear: "left" };

  return (
    // The list's usual padding is out here, because it would add to the
    // height the list moves by.
    <Box sx={{ flex: "1 1 0", minHeight: 0, pt: 0.5, overflow: "hidden" }}>
      <List
        dense
        disablePadding
        sx={{
          transform: showIncoming ? "none" : "translateY(-100%)",
          ...transition({ transform: showIncoming ? [slow] : [slow, fast] }),
        }}
      >
        {/* The top edge would cut through this line as it moves, so it
            appears once it is nearly in place, and goes before it leaves. */}
        <ActivityItem
          entry={incoming}
          aria-hidden={!showIncoming}
          sx={{ opacity: showIncoming ? 1 : 0, ...transition({ opacity: showIncoming ? [base, base] : [fast] }) }}
        />
        <ActivityItem entry={previous} sx={float} />
        <ActivityItem
          entry={oldest}
          aria-hidden={showIncoming}
          sx={{ ...float, opacity: showIncoming ? 0 : 1, ...transition({ opacity: showIncoming ? [fast] : [base, base] }) }}
        />
      </List>
    </Box>
  );
}

interface CountingAmountProps {
  cents: number;
  currency: string;
  progress: MotionValue<number>;
}

// The final value is always there, invisible: it gives screen readers one
// steady number, and keeps the chip from growing as the digits do.
function CountingAmount({ cents, currency, progress }: CountingAmountProps) {
  const counted = useTransform(progress, (value) => formatCents(Math.round(cents * value), currency));

  return (
    <Box component="span" sx={{ display: "inline-grid", "& > *": { gridArea: "1 / 1" } }}>
      <Box component="span" sx={{ opacity: 0 }}>
        {formatCents(cents, currency)}
      </Box>
      <motion.span aria-hidden>{counted}</motion.span>
    </Box>
  );
}

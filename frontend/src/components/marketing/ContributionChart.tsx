import { Box, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { darkColors, lightColors } from "../../theme/colors";
import {
  cssTransition,
  growFromBaseline,
  motionDuration,
  scaleIn,
  staggerChildren,
  withReducedMotion,
} from "../../theme/motion";
import { tabularNums } from "../../theme/theme";
import { formatCents } from "../../utils/currency";
import { firstName } from "../../utils/name";
import { useMarketingPalette } from "./marketingPalette";
import { marshContributions } from "./marshContributions";
import { buildMarshExpenses } from "./marshExpenses";
import { marshSiblings, withSiblingColors } from "./marshShared";
import type { SiblingWithColor } from "./marshShared";
import { buildMarshTasks } from "./marshTasks";
import { SiblingAvatar } from "./SiblingAvatar";
import { useReveal } from "./useReveal";
import type { Contribution } from "../../types";

const visuallyHidden = {
  position: "absolute",
  width: "1px",
  height: "1px",
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
};

const TASKS_LABEL = "Tasks finished";
const MONEY_LABEL = "Money fronted";
const DETAIL = "contribution-detail";
const BAR_HEIGHT = 12;

// From md the second measure starts at the page's second text column, half
// of FairnessSpotlight's gap past the middle.
const columns = {
  xs: "36px minmax(0, 1fr)",
  sm: "116px 208px minmax(0, 1fr)",
  md: "128px calc(50% - 96px) minmax(0, 1fr)",
  lg: "176px calc(50% - 144px) minmax(0, 1fr)",
};

/**
 * Who has carried what: one row per sibling and two measures side by side,
 * each from its own zero. It's one real table. The marks are hidden from a
 * screen reader, which gets the line under them instead. That line shows on
 * hover, focus or tap.
 */
export function ContributionChart() {
  const mode = useTheme().palette.mode;
  const siblings = withSiblingColors(marshSiblings, mode);
  const [{ contributions, totals }] = useState(() => buildContributions(new Date()));

  return (
    // The roles restate the table's own, which display: grid drops.
    <Box component="table" role="table" sx={{ display: "block", width: "100%", position: "relative" }}>
      <Box component="caption" sx={visuallyHidden}>
        Tasks finished and money fronted by each Marsh sibling
      </Box>
      <Box component="thead" role="rowgroup" sx={{ display: { xs: "contents", sm: "block" } }}>
        <Box
          component="tr"
          role="row"
          sx={[
            { display: "grid", gridTemplateColumns: columns, pb: 2 },
            // On a phone each measure has its own label instead.
            (theme) => ({ [theme.breakpoints.down("sm")]: visuallyHidden }),
          ]}
        >
          <Box component="th" role="columnheader" scope="col" sx={{ p: 0 }}>
            <Box component="span" sx={visuallyHidden}>
              Sibling
            </Box>
          </Box>
          <ColumnHeader>{TASKS_LABEL}</ColumnHeader>
          <ColumnHeader>{MONEY_LABEL}</ColumnHeader>
        </Box>
      </Box>
      <Box component="tbody" role="rowgroup" sx={{ display: "block" }}>
        {contributions.map((contribution) => (
          <SiblingRow
            key={contribution.member_id}
            sibling={siblings.find(({ id }) => id === contribution.member_id)!}
            contribution={contribution}
            totals={totals}
          />
        ))}
      </Box>
    </Box>
  );
}

function ColumnHeader({ children }: { children: ReactNode }) {
  return (
    <Typography
      component="th"
      role="columnheader"
      scope="col"
      sx={{ p: 0, textAlign: "left", fontSize: 14, fontWeight: 500, lineHeight: "20px", color: "text.secondary" }}
    >
      {children}
    </Typography>
  );
}

interface SiblingRowProps {
  sibling: SiblingWithColor;
  contribution: Contribution;
  totals: Totals;
}

function SiblingRow({ sibling, contribution, totals }: SiblingRowProps) {
  const palette = useMarketingPalette(useTheme().palette.mode);
  const ref = useRef<HTMLTableRowElement>(null);
  const { revealed, reducedMotion } = useReveal(ref, 0.6);
  const entrance = { initial: "hidden", animate: revealed ? "visible" : "hidden" };
  const { tasks_completed: tasks, expenses_paid_cents: cents, expenses_paid_count: count } = contribution;

  return (
    <Box
      component="tr"
      role="row"
      ref={ref}
      tabIndex={0}
      // Safari on a phone doesn't focus a row on tap by itself.
      onClick={(event) => event.currentTarget.focus()}
      sx={{
        display: "grid",
        gridTemplateColumns: columns,
        columnGap: { xs: 1.5, sm: 0 },
        alignItems: "center",
        minHeight: { sm: 96, md: 104 },
        "& + &": { mt: { xs: 7, sm: 0 } },
        [`&:hover .${DETAIL}, &:focus .${DETAIL}`]: { opacity: 1 },
      }}
    >
      <Box component="th" role="rowheader" scope="row" sx={{ display: "contents", textAlign: "left" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, gridColumn: { xs: "1 / -1", sm: 1 } }}>
          <SiblingAvatar sibling={sibling} large />
          <Typography component="span" sx={{ fontSize: { xs: 16, lg: 18 }, fontWeight: 600 }}>
            {firstName(sibling.fullName)}
          </Typography>
        </Box>
      </Box>

      <Measure
        label={TASKS_LABEL}
        value={String(tasks)}
        detail={`${tasks} of ${totals.tasks} tasks finished`}
      >
        <Box
          component={motion.span}
          {...entrance}
          variants={withReducedMotion(staggerChildren, reducedMotion)}
          sx={{
            display: "grid",
            gridTemplateColumns: `repeat(${totals.mostTasks}, var(--mark))`,
            columnGap: "var(--mark-gap)",
          }}
        >
          {Array.from({ length: tasks }, (_, i) => (
            <Box
              key={i}
              component={motion.span}
              variants={withReducedMotion(scaleIn, reducedMotion)}
              sx={{ height: BAR_HEIGHT, borderRadius: "4px", bgcolor: palette.clay.border }}
            />
          ))}
        </Box>
      </Measure>

      <Measure
        label={MONEY_LABEL}
        value={formatCents(cents)}
        detail={`${count} ${count === 1 ? "expense" : "expenses"}, ${formatCents(cents)} of ${formatCents(totals.cents)}`}
        fills
      >
        <Box
          component="span"
          sx={{ display: "block", overflow: "hidden", width: `${(cents / totals.mostCents) * 100}%` }}
        >
          <Box
            component={motion.span}
            {...entrance}
            variants={withReducedMotion(growFromBaseline, reducedMotion)}
            sx={{ display: "block", height: BAR_HEIGHT, borderRadius: "0 4px 4px 0", bgcolor: palette.sage.border }}
          />
        </Box>
      </Measure>
    </Box>
  );
}

interface MeasureProps {
  label: string;
  value: string;
  /** The same value among the family's total. */
  detail: string;
  /** Whether the track takes all the width there is, or only its marks'. */
  fills?: boolean;
  children: ReactNode;
}

function Measure({ label, value, detail, fills = false, children }: MeasureProps) {
  const colors = useTheme().palette.mode === "dark" ? darkColors : lightColors;

  return (
    <Box
      component="td"
      role="cell"
      sx={{
        "--mark": { xs: "32px", sm: "20px", md: "26px", lg: "34px" },
        "--mark-gap": { xs: "6px", sm: "5px", lg: "6px" },
        position: "relative",
        gridColumn: { xs: 2, sm: "auto" },
        alignSelf: "stretch",
        display: "grid",
        gridTemplateColumns: { xs: "minmax(0, 1fr) auto", sm: fills ? "minmax(0, 1fr) auto" : "auto auto" },
        justifyContent: "start",
        alignItems: "center",
        columnGap: { xs: 1, sm: 2, lg: 3 },
        p: 0,
        mt: { xs: fills ? 4.5 : 1.5, sm: 0 },
      }}
    >
      <Typography aria-hidden component="span" sx={{ display: { sm: "none" }, fontSize: 14, color: "text.secondary" }}>
        {label}
      </Typography>
      <Box
        aria-hidden
        component="span"
        sx={{
          gridRow: { xs: 2, sm: 1 },
          gridColumn: { xs: "1 / -1", sm: 1 },
          alignSelf: "stretch",
          display: "grid",
          alignItems: "center",
          height: { xs: 28, sm: "auto" },
          borderLeft: "1px solid",
          borderColor: colors.hairlineStrong,
        }}
      >
        {children}
      </Box>
      <Typography
        aria-hidden
        component="span"
        sx={{
          textAlign: "right",
          minWidth: { sm: fills ? 76 : 0, md: fills ? 92 : 0, lg: fills ? 120 : 0 },
          fontSize: { xs: 18, md: 22, lg: 28 },
          fontWeight: 600,
          lineHeight: 1.2,
          ...tabularNums,
        }}
      >
        {value}
      </Typography>
      <Typography
        component="span"
        className={DETAIL}
        sx={{
          position: "absolute",
          top: { xs: "100%", sm: "calc(50% + 14px)", lg: "calc(50% + 18px)" },
          left: { xs: 0, sm: 12 },
          fontSize: 13,
          lineHeight: "20px",
          whiteSpace: "nowrap",
          color: "text.secondary",
          opacity: 0,
          ...cssTransition({ opacity: [motionDuration.fast] }),
        }}
      >
        {detail}
      </Typography>
    </Box>
  );
}

interface Totals {
  tasks: number;
  cents: number;
  mostTasks: number;
  mostCents: number;
}

function buildContributions(now: Date): { contributions: Contribution[]; totals: Totals } {
  const tasks = buildMarshTasks(now);
  const expenses = buildMarshExpenses(now);
  const contributions = marshContributions(tasks, expenses, marshSiblings);
  return {
    contributions,
    totals: {
      tasks: tasks.length,
      cents: expenses.reduce((sum, { expense }) => sum + expense.amount_cents, 0),
      mostTasks: Math.max(...contributions.map((c) => c.tasks_completed)),
      mostCents: Math.max(...contributions.map((c) => c.expenses_paid_cents)),
    },
  };
}

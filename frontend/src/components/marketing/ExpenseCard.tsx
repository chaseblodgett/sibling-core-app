import { Box, Chip, Paper, Stack, Typography } from "@mui/material";
import { motion, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { tabularNums } from "../../theme/theme";
import { formatCents } from "../../utils/currency";
import { firstName } from "../../utils/name";
import type { ExpenseWithSplits } from "./marshExpenses";
import type { SiblingWithColor } from "./marshShared";
import { SiblingAvatar } from "./SiblingAvatar";
import { smallPhone } from "./VignetteFrame";

interface ExpenseCardProps extends ExpenseWithSplits {
  siblings: SiblingWithColor[];
  /** 0 to 1. Drives every amount on the card, so the shares always add up
   * to the total. Omit for plain amounts. */
  progress?: MotionValue<number>;
}

export function ExpenseCard({ expense, splits, siblings, progress }: ExpenseCardProps) {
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

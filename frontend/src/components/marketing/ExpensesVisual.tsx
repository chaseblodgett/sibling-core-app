import { Box, Chip, List, ListItem, ListItemText, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useState } from "react";
import { elevationShadow } from "../../theme/elevation";
import { cardRadius, tabularNums } from "../../theme/theme";
import type { Balance, Family } from "../../types";
import { formatCents } from "../../utils/currency";
import { familyColorMap } from "../../utils/familyColor";
import { FamilySection } from "../FamilySection";
import { marshBalances } from "./marshContributions";
import { buildMarshExpenses } from "./marshExpenses";
import type { ExpenseWithSplits } from "./marshExpenses";
import { buildMarshFamily, marshSiblings, withSiblingColors } from "./marshShared";
import { pxTypeSx } from "./pxType";
import { SiblingAvatar } from "./SiblingAvatar";

const TOOTH = 16;

const siblingName = (id: string) => marshSiblings.find((sibling) => sibling.id === id)!.fullName;

/** One split expense as a big receipt, with the family's balances lying on its corner. */
export function ExpensesVisual() {
  const [{ family, split, balances }] = useState(() => buildRecords(new Date()));

  return (
    <Box role="group" aria-label="Preview: a shared expense and the Marsh family's balances" sx={{ height: "100%", ...pxTypeSx }}>
      <Receipt {...split} />
      <Balances family={family} balances={balances} />
    </Box>
  );
}

function Receipt({ expense, splits }: ExpenseWithSplits) {
  const mode = useTheme().palette.mode;
  const siblings = withSiblingColors(marshSiblings, mode);

  return (
    <Box
      sx={{
        position: "relative",
        width: { xs: "95%", sm: "80%", md: "88%", lg: "80%" },
        px: { xs: 2.5, sm: 4 },
        pt: { xs: 2.5, sm: 4 },
        // Clear of the balances, which cover the bottom right corner.
        pb: 10,
        bgcolor: "background.paper",
        border: 1,
        borderBottom: 0,
        borderColor: "divider",
        borderRadius: `${cardRadius}px ${cardRadius}px 0 0`,
        boxShadow: elevationShadow(mode, 2),
        // The torn edge.
        "&::after": {
          content: '""',
          position: "absolute",
          top: "100%",
          left: 0,
          right: 0,
          height: `${TOOTH / 2}px`,
          background: (theme) =>
            `conic-gradient(from -45deg at 50% 100%, ${theme.palette.background.paper} 25%, transparent 0) 0 0 / ${TOOTH}px 100%`,
        },
      }}
    >
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 2 }}>
        <div>
          <Typography sx={{ fontSize: { xs: 16, sm: 18 }, fontWeight: 600, lineHeight: 1.35 }}>{expense.description}</Typography>
          <Typography variant="body2" sx={{ mt: 0.5, color: "text.secondary" }}>
            Paid by {siblingName(expense.paid_by)}
          </Typography>
        </div>
        <Chip label={expense.category} size="small" variant="outlined" />
      </Stack>
      <Typography
        sx={{ ...tabularNums, mt: { xs: 2, sm: 3 }, fontSize: { xs: 44, sm: 60 }, fontWeight: 600, lineHeight: 1.1, letterSpacing: "-0.03em" }}
      >
        {formatCents(expense.amount_cents, expense.currency)}
      </Typography>
      <List sx={{ mt: { xs: 2, sm: 3 }, pt: 1.5, pb: 0, borderTop: "2px dashed", borderColor: "divider" }}>
        {splits.map((share) => (
          <ListItem key={share.id} disableGutters sx={{ gap: 1.5, py: 0.75 }}>
            <SiblingAvatar sibling={siblings.find(({ id }) => id === share.member_id)!} large />
            <ListItemText
              primary={siblingName(share.member_id)}
              secondary={`Owes ${formatCents(share.share_cents, expense.currency)}`}
              slotProps={{ primary: { sx: { lineHeight: 1.4 } }, secondary: { sx: tabularNums } }}
              sx={{ my: 0 }}
            />
            <Chip
              label={share.settled ? "Settled" : "Unsettled"}
              size="small"
              color={share.settled ? "success" : "default"}
              variant="outlined"
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}

// What the family owes each other overall, as at the top of the Expenses page.
function Balances({ family, balances }: { family: Family; balances: Balance[] }) {
  const theme = useTheme();
  const mode = theme.palette.mode;

  return (
    <Box
      sx={{
        position: "relative",
        width: { xs: "86%", sm: "56%", md: "68%", lg: "56%" },
        mt: -7,
        ml: "auto",
        borderRadius: `${cardRadius}px`,
        boxShadow: `0 0 0 1px ${theme.palette.divider}, ${elevationShadow(mode, 2)}`,
      }}
    >
      <FamilySection
        family={family}
        color={familyColorMap([family], mode).get(family.id)!}
        titleComponent="p"
        highContrastAvatar
      >
        <List dense sx={{ px: 1 }}>
          {balances.map(({ member_id, net_cents }) => (
            <ListItem key={member_id} disableGutters sx={{ px: 2, py: 0.25 }}>
              <ListItemText primary={siblingName(member_id)} secondary={net_cents > 0 ? "is owed" : "owes"} />
              <Typography
                variant="body2"
                sx={{ ...tabularNums, color: net_cents > 0 ? "success.main" : "error.main", fontWeight: 600 }}
              >
                {formatCents(Math.abs(net_cents))}
              </Typography>
            </ListItem>
          ))}
        </List>
      </FamilySection>
    </Box>
  );
}

function buildRecords(now: Date) {
  const expenses = buildMarshExpenses(now);
  return {
    family: buildMarshFamily(now),
    split: expenses.find(({ expense }) => expense.id === "marsh-expense-grab-bar-installation")!,
    balances: marshBalances(expenses, marshSiblings),
  };
}

// The Marsh family's full expense ledger (content.go's buildExpenses, 12
// entries, each split three ways). Every description, amount, category
// and incurred-day offset below matches buildExpenses character for
// character; shares are listed Daniel/Sarah/Kevin, buildExpenses' own
// split order.
import type { MarshSibling } from "./marshShared";
import { offsetDays, MARSH_FAMILY_ID, siblingDaniel, siblingKevin, siblingSarah } from "./marshShared";
import type { Expense, ExpenseSplit } from "../../types";

export interface ExpenseWithSplits {
  expense: Expense;
  splits: ExpenseSplit[];
}

interface ExpenseRow {
  /** Used for the expense id (`marsh-expense-<slug>`) and its splits' ids. */
  slug: string;
  description: string;
  amountCents: number;
  category: string;
  /** Days from "now" — content.go's `days(now, n)`. */
  incurredDays: number;
  paidBy: MarshSibling;
  /** Shares in Daniel/Sarah/Kevin order, buildExpenses' own Splits order. */
  shares: [number, number, number];
}

// content.go's buildExpenses, top to bottom.
const EXPENSE_ROWS: ExpenseRow[] = [
  {
    slug: "endocrinologist-copay",
    description: "Copay — Grace's endocrinologist visit",
    amountCents: 4500,
    category: "Medical",
    incurredDays: -19,
    paidBy: siblingSarah,
    shares: [1500, 1500, 1500],
  },
  {
    slug: "pharmacy-refill",
    description: "Pharmacy — metformin and lisinopril refill",
    amountCents: 6200,
    category: "Pharmacy",
    incurredDays: -18,
    paidBy: siblingDaniel,
    shares: [2066, 2067, 2067],
  },
  {
    slug: "grab-bar-installation",
    description: "Grab bar installation — bathroom",
    amountCents: 24000,
    category: "Home",
    incurredDays: -17,
    paidBy: siblingSarah,
    shares: [8000, 8000, 8000],
  },
  {
    slug: "dme-rental",
    description: "Durable medical equipment rental — hospital bed, first two weeks",
    amountCents: 18500,
    category: "Medical",
    incurredDays: -16,
    paidBy: siblingSarah,
    shares: [6167, 6166, 6167],
  },
  {
    slug: "groceries-staples",
    description: "Groceries — Grace's diabetic-friendly staples",
    amountCents: 8740,
    category: "Groceries",
    incurredDays: -15,
    paidBy: siblingDaniel,
    shares: [2914, 2913, 2913],
  },
  {
    slug: "pharmacy-teststrips",
    description: "Pharmacy — glucose test strips and lancets",
    amountCents: 3800,
    category: "Pharmacy",
    incurredDays: -12,
    paidBy: siblingDaniel,
    shares: [1267, 1267, 1266],
  },
  {
    slug: "pt-copay",
    description: "PT copay — Bright Path Rehab",
    amountCents: 3500,
    category: "Medical",
    incurredDays: -10,
    paidBy: siblingDaniel,
    shares: [1167, 1167, 1166],
  },
  {
    slug: "groceries-weekly-run",
    description: "Groceries — weekly run",
    amountCents: 6230,
    category: "Groceries",
    incurredDays: -9,
    paidBy: siblingKevin,
    shares: [2077, 2077, 2076],
  },
  {
    slug: "diabetic-shoes",
    description: "Diabetic-safe shoes",
    amountCents: 5800,
    category: "Medical",
    incurredDays: -8,
    paidBy: siblingSarah,
    shares: [1934, 1933, 1933],
  },
  {
    slug: "ortho-followup-copay",
    description: "Copay — orthopedic surgeon follow-up",
    amountCents: 6000,
    category: "Medical",
    incurredDays: -6,
    paidBy: siblingSarah,
    shares: [2000, 2000, 2000],
  },
  {
    slug: "groceries-restock",
    description: "Groceries — restock after Grace's aide shopping trip",
    amountCents: 4320,
    category: "Groceries",
    incurredDays: -4,
    paidBy: siblingDaniel,
    shares: [1440, 1440, 1440],
  },
  {
    slug: "pharmacy-lisinopril-cuff",
    description: "Pharmacy — lisinopril refill and a blood-pressure cuff",
    amountCents: 4100,
    category: "Pharmacy",
    incurredDays: -2,
    paidBy: siblingDaniel,
    shares: [1367, 1367, 1366],
  },
];

// Daniel/Sarah/Kevin, buildExpenses' own Splits order, paired with the
// key each split id uses.
const SIBLING_ORDER: [MarshSibling, string][] = [
  [siblingDaniel, "daniel"],
  [siblingSarah, "sarah"],
  [siblingKevin, "kevin"],
];

// buildExpenses' Splits are "Settled" per entry, but the pattern is
// regular across all 12: a sibling's own split is settled the moment
// they're the payer (trivially, since they fronted the money), Daniel
// and Sarah settle back promptly regardless of who paid, and Kevin's
// share stays unsettled unless he's the one who paid — the imbalance
// buildExpenses' own comment calls out ("Kevin lags on reimbursing").
function isSettled(sibling: MarshSibling, paidBy: MarshSibling): boolean {
  return sibling.id !== siblingKevin.id || sibling.id === paidBy.id;
}

/** All 12 of content.go's buildExpenses entries, in its order. */
export function buildMarshExpenses(now: Date): ExpenseWithSplits[] {
  return EXPENSE_ROWS.map((row) => {
    const incurredAt = offsetDays(now, row.incurredDays);
    const expense: Expense = {
      id: `marsh-expense-${row.slug}`,
      family_id: MARSH_FAMILY_ID,
      paid_by: row.paidBy.id,
      description: row.description,
      amount_cents: row.amountCents,
      currency: "USD",
      category: row.category,
      incurred_at: incurredAt,
      created_at: incurredAt,
      updated_at: incurredAt,
    };
    const splits: ExpenseSplit[] = SIBLING_ORDER.map(([sibling, key], i) => ({
      id: `marsh-split-${row.slug}-${key}`,
      expense_id: expense.id,
      member_id: sibling.id,
      share_cents: row.shares[i],
      settled: isSettled(sibling, row.paidBy),
    }));
    return { expense, splits };
  });
}

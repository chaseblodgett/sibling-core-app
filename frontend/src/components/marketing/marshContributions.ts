// Derives the "who's contributing" and "who's owed" numbers from the
// Marsh fixtures, the same way the real dashboard derives them from the
// database — so the marketing page's chart shows numbers a visitor could
// actually reproduce by reading the task board and the ledger.
import type { MarshSibling } from "./marshShared";
import type { ExpenseWithSplits } from "./marshExpenses";
import type { Balance, Contribution, Task } from "../../types";

/**
 * Mirrors ContributionService.GetContributions
 * (backend/api/internal/service/contribution_service.go:41-87): tasks
 * completed per member, then expenses fronted (count and cents) per
 * member, every member included even at zero.
 *
 * The real service counts `task.completed` activity entries per actor,
 * not tasks by assignee, because the tasks table has no completed-by
 * column. This fixture can take the shortcut of counting `done` tasks by
 * assignee instead, because content.go's buildActivity comment
 * guarantees the two always agree here: every task buildTasks marks
 * `done` has a matching task.completed entry attributed to its assignee,
 * and vice versa.
 */
export function marshContributions(tasks: Task[], expenses: ExpenseWithSplits[], siblings: MarshSibling[]): Contribution[] {
  const contributions: Contribution[] = siblings.map((sibling) => {
    const paid = expenses.filter(({ expense }) => expense.paid_by === sibling.id);
    return {
      member_id: sibling.id,
      member_name: sibling.fullName,
      tasks_completed: tasks.filter((t) => t.status === "done" && t.assignee_id === sibling.id).length,
      expenses_paid_count: paid.length,
      expenses_paid_cents: paid.reduce((sum, { expense }) => sum + expense.amount_cents, 0),
    };
  });

  // contribution_service.go:77-85's sort: tasks completed desc, then
  // cents fronted desc, then name asc (a plain `<`, same as Go's string
  // compare for this data).
  contributions.sort((a, b) => {
    if (a.tasks_completed !== b.tasks_completed) return b.tasks_completed - a.tasks_completed;
    if (a.expenses_paid_cents !== b.expenses_paid_cents) return b.expenses_paid_cents - a.expenses_paid_cents;
    return a.member_name < b.member_name ? -1 : a.member_name > b.member_name ? 1 : 0;
  });
  return contributions;
}

/**
 * Mirrors ExpenseService.GetBalances
 * (backend/api/internal/service/expense_service.go:209-247): for every
 * unsettled split, the share moves from the non-payer's net to the
 * payer's; a member who nets to zero is left out entirely (unlike
 * marshContributions, which lists everyone); the rest are sorted by
 * member id ascending.
 */
export function marshBalances(expenses: ExpenseWithSplits[], siblings: MarshSibling[]): Balance[] {
  const net = new Map<string, number>();
  for (const { expense, splits } of expenses) {
    for (const split of splits) {
      // Settled, or the payer's own share of their own expense — nets to
      // zero either way (expense_service.go's same two-part skip).
      if (split.settled || split.member_id === expense.paid_by) continue;
      net.set(split.member_id, (net.get(split.member_id) ?? 0) - split.share_cents);
      net.set(expense.paid_by, (net.get(expense.paid_by) ?? 0) + split.share_cents);
    }
  }

  return siblings
    .map((sibling) => ({ member_id: sibling.id, net_cents: net.get(sibling.id) ?? 0 }))
    .filter((balance) => balance.net_cents !== 0)
    .sort((a, b) => (a.member_id < b.member_id ? -1 : a.member_id > b.member_id ? 1 : 0));
}

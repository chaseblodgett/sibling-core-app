// A starter set of common caregiving expense categories, offered as
// suggestions in the create/edit Autocomplete. Not an enum — `category`
// stays a free-text string on `Expense` (backend untouched), so existing
// data and a genuinely novel category typed into the same field both
// keep working unchanged.
export const EXPENSE_CATEGORIES = [
  "Medical",
  "Groceries",
  "Household",
  "Transportation",
  "Utilities",
  "Insurance",
  "Personal care",
  "Entertainment",
  "Other",
];

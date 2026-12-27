// A starter set of common caregiving document categories, offered as
// suggestions in the upload/edit Autocomplete. Not an enum — `category`
// stays a free-text string on `Document` (backend untouched beyond the
// new column), so existing data and a genuinely novel category typed
// into the same field both keep working unchanged. Mirrors
// utils/expenseCategories.ts's shape for the equivalent Expenses feature.
export const DOCUMENT_CATEGORIES = ["Legal", "Medical", "Financial", "Insurance", "Identification", "Other"];

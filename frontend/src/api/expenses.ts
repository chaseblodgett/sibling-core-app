import { apiClient } from "./client";
import type { Balance, Expense, ExpenseSplit } from "../types";

export interface ExpenseSplitPayload {
  member_id: string;
  share_cents: number;
}

export interface CreateExpensePayload {
  description: string;
  amount_cents: number;
  currency: string;
  category: string;
  parent_id?: string;
  paid_by?: string;
  splits: ExpenseSplitPayload[];
}

// Amount is deliberately not editable — splits are created to sum to the
// original total, and changing it without touching splits would break
// that invariant. Delete and recreate if the total itself is wrong.
export interface UpdateExpensePayload {
  description?: string;
  category?: string;
  parent_id?: string;
  incurred_at?: string;
}

export const expensesApi = {
  list: (familyId: string, parentId?: string) =>
    apiClient.get<Expense[]>(
      `/families/${familyId}/expenses${parentId ? `?parent_id=${encodeURIComponent(parentId)}` : ""}`,
    ),
  create: (familyId: string, payload: CreateExpensePayload) =>
    apiClient.post<Expense>(`/families/${familyId}/expenses`, payload),
  get: (id: string) => apiClient.get<Expense>(`/expenses/${id}`),
  update: (id: string, payload: UpdateExpensePayload) => apiClient.patch<Expense>(`/expenses/${id}`, payload),
  delete: (id: string) => apiClient.delete<void>(`/expenses/${id}`),
  attachReceipt: (expenseId: string, documentId: string) =>
    apiClient.post<Expense>(`/expenses/${expenseId}/receipt`, { document_id: documentId }),
  removeReceipt: (expenseId: string) => apiClient.delete<Expense>(`/expenses/${expenseId}/receipt`),
  listSplits: (expenseId: string) => apiClient.get<ExpenseSplit[]>(`/expenses/${expenseId}/splits`),
  settleSplit: (splitId: string) => apiClient.post<ExpenseSplit>(`/expenses/splits/${splitId}/settle`),
  balances: (familyId: string) => apiClient.get<Balance[]>(`/families/${familyId}/balances`),
};

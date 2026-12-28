import { Alert, Autocomplete, Box, Checkbox, FormControlLabel, MenuItem, Select, Stack, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { ApiError } from "../../api/client";
import { expensesApi } from "../../api/expenses";
import { useAuth } from "../../context/AuthContext";
import { useNotify } from "../../context/NotificationContext";
import type { Family, Member, Parent } from "../../types";
import { EXPENSE_CATEGORIES } from "../../utils/expenseCategories";
import { FormDialog } from "../FormDialog";

interface CreateExpenseDialogProps {
  open: boolean;
  defaultFamilyId?: string;
  defaultParentId?: string;
  writableFamilies: Family[];
  parentsByFamily: Map<string, Parent[]>;
  membersByFamily: Map<string, Member[]>;
  onClose: () => void;
  onCreated: () => void;
}

// Extracted from ExpensesPage.tsx's former inline create form (Phase 3b
// Task 3) — same fields, same validation, same payload shape — so it can
// be opened from anywhere via QuickAddContext, not just the Expenses page.
export function CreateExpenseDialog({
  open,
  defaultFamilyId,
  defaultParentId,
  writableFamilies,
  parentsByFamily,
  membersByFamily,
  onClose,
  onCreated,
}: CreateExpenseDialogProps) {
  const notify = useNotify();
  const { user } = useAuth();

  const [description, setDescription] = useState("");
  const [amountDollars, setAmountDollars] = useState("");
  const [category, setCategory] = useState("");
  const [familyId, setFamilyId] = useState("");
  const [parentId, setParentId] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [splitMemberIds, setSplitMemberIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset to the dialog's default scope each time it opens, mirroring
  // ExpensesPage's old createFamilyId-default effect but seeded from
  // defaultFamilyId/defaultParentId when the caller provided them.
  useEffect(() => {
    if (!open) return;
    setDescription("");
    setAmountDollars("");
    setCategory("");
    setFamilyId(defaultFamilyId || writableFamilies[0]?.id || "");
    setParentId(defaultParentId || "");
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const familyParents = parentsByFamily.get(familyId) ?? [];
  const familyMembers = membersByFamily.get(familyId) ?? [];

  // Default: split evenly among everyone in the chosen family, and pay as
  // yourself — the common case for logging your own expense. Re-runs
  // whenever the selected family changes (including the initial set from
  // the reset effect above), same as ExpensesPage's old createFamilyId
  // effect.
  useEffect(() => {
    const nextMembers = membersByFamily.get(familyId) ?? [];
    setSplitMemberIds(nextMembers.map((m) => m.id));
    setPaidBy(nextMembers.find((m) => m.user_id === user?.id)?.id ?? "");
  }, [familyId, membersByFamily, user?.id]);

  function toggleSplitMember(memberId: string) {
    setSplitMemberIds((prev) => (prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]));
  }

  async function handleSave() {
    if (!familyId) return;
    const amountCents = Math.round(parseFloat(amountDollars) * 100);
    if (!Number.isFinite(amountCents) || amountCents <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const splits =
        splitMemberIds.length === 0
          ? []
          : (() => {
              const share = Math.floor(amountCents / splitMemberIds.length);
              const remainder = amountCents - share * splitMemberIds.length;
              return splitMemberIds.map((memberId, i) => ({
                member_id: memberId,
                share_cents: i === 0 ? share + remainder : share,
              }));
            })();

      await expensesApi.create(familyId, {
        description,
        amount_cents: amountCents,
        currency: "USD",
        category,
        parent_id: parentId || undefined,
        paid_by: paidBy || undefined,
        splits,
      });
      notify("Expense logged.");
      onCreated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't log that expense.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormDialog open={open} title="New expense" onClose={onClose} onSave={handleSave} saving={submitting} saveLabel="Log expense">
      {error && <Alert severity="error">{error}</Alert>}
      <TextField
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
        fullWidth
        autoFocus
      />
      <TextField
        label="Amount"
        type="number"
        slotProps={{ htmlInput: { step: "0.01", min: "0" } }}
        value={amountDollars}
        onChange={(e) => setAmountDollars(e.target.value)}
        required
        fullWidth
      />
      <Autocomplete
        freeSolo
        options={EXPENSE_CATEGORIES}
        inputValue={category}
        onInputChange={(_, value) => setCategory(value)}
        renderInput={(params) => <TextField {...params} label="Category" />}
        fullWidth
      />
      {writableFamilies.length > 1 && (
        <Select size="small" value={familyId} onChange={(e) => setFamilyId(e.target.value)} fullWidth>
          {writableFamilies.map((f) => (
            <MenuItem key={f.id} value={f.id}>
              {f.name}
            </MenuItem>
          ))}
        </Select>
      )}
      <Select size="small" value={parentId} onChange={(e) => setParentId(e.target.value)} displayEmpty fullWidth>
        <MenuItem value="">No parent (general)</MenuItem>
        {familyParents.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {p.name}
          </MenuItem>
        ))}
      </Select>
      <Select size="small" value={paidBy} onChange={(e) => setPaidBy(e.target.value)} fullWidth>
        <MenuItem value="" disabled>
          Paid by…
        </MenuItem>
        {familyMembers.map((m) => (
          <MenuItem key={m.id} value={m.id}>
            {m.full_name || m.email}
          </MenuItem>
        ))}
      </Select>
      <Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
          Split evenly between:
        </Typography>
        <Stack direction="row" sx={{ flexWrap: "wrap" }}>
          {familyMembers.map((m) => (
            <FormControlLabel
              key={m.id}
              control={
                <Checkbox size="small" checked={splitMemberIds.includes(m.id)} onChange={() => toggleSplitMember(m.id)} />
              }
              label={m.full_name || m.email}
            />
          ))}
        </Stack>
      </Box>
    </FormDialog>
  );
}

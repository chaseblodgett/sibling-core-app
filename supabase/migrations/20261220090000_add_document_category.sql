-- Free-text category on documents, same shape as expenses.category
-- (Phase 19): a plain string, not an enum, so existing documents and a
-- genuinely novel category typed into the same field both keep working.
-- Suggested categories live client-side only.

alter table documents add column category text not null default '';

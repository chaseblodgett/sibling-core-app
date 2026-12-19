-- Lightweight, append-only notes on a task — a sibling leaving context
-- ("Called the doctor, they said...") that doesn't fit a status change,
-- without building a full comment system (no edit, no delete, no
-- threading). author_name is snapshotted at write time, same
-- "snapshot for display" precedent as activity_log, so a note still
-- reads correctly after the member who wrote it leaves the family.

create table task_notes (
    id          uuid primary key default gen_random_uuid(),
    task_id     uuid not null references tasks(id) on delete cascade,
    author_id   uuid references members(id) on delete set null,
    author_name text not null,
    body        text not null,
    created_at  timestamptz not null default now()
);

create index idx_task_notes_task_created on task_notes(task_id, created_at asc);

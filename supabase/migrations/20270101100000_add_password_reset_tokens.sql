-- Password reset tokens. The raw token only ever appears in the emailed
-- link; the table stores its SHA-256 hex digest, so a database leak can't be
-- replayed. Tokens are single-use (used_at is set by one atomic UPDATE) and
-- expire one hour after creation.

create table password_reset_tokens (
    id         uuid primary key default gen_random_uuid(),
    user_id    uuid not null references users(id) on delete cascade,
    token_hash text not null unique,
    expires_at timestamptz not null,
    used_at    timestamptz,
    created_at timestamptz not null default now()
);

create index idx_password_reset_tokens_user_id on password_reset_tokens(user_id);

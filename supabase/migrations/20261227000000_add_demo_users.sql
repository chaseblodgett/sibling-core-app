-- Demo mode support: allow trial accounts to have a fixed demo period.
-- is_demo flags demo accounts; demo_expires_at tracks when the demo period ends.
-- Partial index on demo_expires_at ensures efficient queries for demo expiration checks.

alter table users add column is_demo boolean not null default false;
alter table users add column demo_expires_at timestamptz;

create index idx_demo_expires_at on users(demo_expires_at) where is_demo;

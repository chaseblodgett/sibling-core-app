-- Split users.name into first_name/last_name — the signup form already
-- collects them as two separate fields; this makes the stored model
-- match instead of silently re-joining them server-side. Backfilled from
-- the existing combined name (first word vs. everything after it) so
-- existing accounts don't lose their name on upgrade.

alter table users add column first_name text not null default '';
alter table users add column last_name text not null default '';

update users
set first_name = split_part(name, ' ', 1),
    last_name = trim(substring(name from length(split_part(name, ' ', 1)) + 1))
where name is not null;

alter table users drop column name;

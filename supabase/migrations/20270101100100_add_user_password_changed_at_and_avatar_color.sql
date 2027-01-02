-- password_changed_at: set on every password reset or change. A JWT issued
-- before this moment is rejected, so changing a password signs out every
-- other session. Null means the password has never changed.
alter table users add column password_changed_at timestamptz;

-- avatar_color: the user's chosen avatar tint; null falls back to the
-- app's default color.
alter table users add column avatar_color text check (avatar_color in ('sage', 'clay', 'dusty_blue', 'gold', 'plum', 'bark'));

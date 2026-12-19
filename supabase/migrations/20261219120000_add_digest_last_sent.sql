-- Tracks when a user last received a digest email, so the digest
-- scheduler (internal/scheduler) can tell who's due without ever
-- double-sending. Null means "never sent" — due immediately once their
-- cadence elapses from account/preferences creation.

alter table notification_preferences
    add column last_digest_sent_at timestamptz;

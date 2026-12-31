-- Settings → Account and Notifications (SCO-341, SCO-342).

-- Which device a session belongs to ("Chrome on macOS", never the raw user agent or the address),
-- when it was last used, and when its owner last proved who they are (a sign-in or their password).
ALTER TABLE sessions ADD COLUMN device TEXT NOT NULL DEFAULT '';
ALTER TABLE sessions ADD COLUMN last_seen_at INTEGER;
ALTER TABLE sessions ADD COLUMN confirmed_at INTEGER;

-- When a person's alert emails wait, and the Monday summary.
ALTER TABLE alert_prefs ADD COLUMN paused_until INTEGER;
ALTER TABLE alert_prefs ADD COLUMN quiet_start INTEGER CHECK (quiet_start BETWEEN 0 AND 23);
ALTER TABLE alert_prefs ADD COLUMN quiet_end INTEGER CHECK (quiet_end BETWEEN 0 AND 23);
ALTER TABLE alert_prefs ADD COLUMN quiet_zone TEXT;
ALTER TABLE alert_prefs ADD COLUMN weekly_summary INTEGER NOT NULL DEFAULT 0;
ALTER TABLE alert_prefs ADD COLUMN summary_sent_at INTEGER;

-- An alert that fired while its owner's emails were waiting; the hourly check sends it afterwards.
ALTER TABLE alert_state ADD COLUMN held INTEGER NOT NULL DEFAULT 0;

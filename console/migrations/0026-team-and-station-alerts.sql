-- Team alerts, and an alert for a shore station that stops checking in (ADR-0015).
-- Apply: wrangler d1 migrations apply scout-console --remote

-- Team alerts reach every member and admin. This is one person's own way out of them; no row = on.
ALTER TABLE alert_prefs ADD COLUMN team INTEGER NOT NULL DEFAULT 1;

-- A team alert is a rule with no owner (user_id NULL), so it outlives whoever set it.
-- A fifth alert-rule kind, station: value is hours without a check-in, from any shore station.
-- SQLite cannot widen a CHECK in place, so alert_rules is rebuilt as in 0017. alert_state gains the
-- station it is about ('' for a buoy; buoy_id is 0 for a station), so each station fires by itself,
-- and whom it emails, so each person's pause, quiet hours and reminders work for a team alert too.
PRAGMA defer_foreign_keys = true;

CREATE TABLE alert_state_keep AS SELECT * FROM alert_state;
CREATE TABLE alert_off_links_keep AS SELECT * FROM alert_off_links;
DROP TABLE alert_state;

CREATE TABLE alert_rules_next (
  id           TEXT PRIMARY KEY,
  user_id      TEXT REFERENCES users(id) ON DELETE CASCADE,
  buoy_id      INTEGER,
  kind         TEXT NOT NULL CHECK (kind IN ('threshold', 'flag', 'silence', 'bleaching', 'station')),
  metric       TEXT,
  op           TEXT CHECK (op IN ('above', 'below')),
  value        REAL,
  remind_hours INTEGER,
  enabled      INTEGER NOT NULL DEFAULT 1,
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL
);
INSERT INTO alert_rules_next SELECT id, user_id, buoy_id, kind, metric, op, value, remind_hours, enabled, created_at, updated_at
  FROM alert_rules;
DROP TABLE alert_rules;
ALTER TABLE alert_rules_next RENAME TO alert_rules;
CREATE INDEX alert_rules_user ON alert_rules(user_id);

CREATE TABLE alert_state (
  rule_id      TEXT NOT NULL REFERENCES alert_rules(id) ON DELETE CASCADE,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  buoy_id      INTEGER NOT NULL,
  device_id    TEXT NOT NULL DEFAULT '',
  firing       INTEGER NOT NULL DEFAULT 0,
  since        INTEGER,
  last_sent_at INTEGER,
  last_value   REAL,
  held         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (rule_id, user_id, buoy_id, device_id)
);
INSERT INTO alert_state (rule_id, user_id, buoy_id, firing, since, last_sent_at, last_value, held)
  SELECT s.rule_id, r.user_id, s.buoy_id, s.firing, s.since, s.last_sent_at, s.last_value, s.held
  FROM alert_state_keep s JOIN alert_rules r ON r.id = s.rule_id;
INSERT OR IGNORE INTO alert_off_links SELECT * FROM alert_off_links_keep;
DROP TABLE alert_state_keep;
DROP TABLE alert_off_links_keep;

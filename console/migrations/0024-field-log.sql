-- Field log (SCO-344): what someone physically did to a buoy (cleaned it, swapped the SD card, moved
-- the anchor), with a note and photos, so a jump in the data can be told apart from a wiped sensor.
-- `happened_at` is when the work was done, `created_at` when it was written down. The kinds are
-- checked in worker/field-log.js, so adding one needs no migration. Photos are in R2 under
-- field-photos/<id> (worker/storage.js budgets them).
-- Apply: wrangler d1 migrations apply scout-console --remote

CREATE TABLE field_log (
  id           TEXT PRIMARY KEY,
  buoy_id      INTEGER NOT NULL REFERENCES buoys(buoy_id) ON DELETE CASCADE,
  kind         TEXT NOT NULL,
  happened_at  INTEGER NOT NULL,
  note         TEXT NOT NULL DEFAULT '',
  author_id    TEXT REFERENCES users(id) ON DELETE SET NULL,
  author_label TEXT NOT NULL,
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL
);
CREATE INDEX field_log_buoy ON field_log(buoy_id, happened_at);

CREATE TABLE field_log_photos (
  id           TEXT PRIMARY KEY,
  entry_id     TEXT NOT NULL REFERENCES field_log(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL CHECK (content_type IN ('image/png', 'image/jpeg')),
  bytes        INTEGER NOT NULL,
  created_at   INTEGER NOT NULL
);
CREATE INDEX field_log_photos_entry ON field_log_photos(entry_id);

-- SD card import: a buoy sends 1-3 readings a day but keeps every one on its SD card, so a retrieved
-- card can be merged into the readings that came by radio (worker/card-import.js).
-- Apply: wrangler d1 migrations apply scout-console --remote

-- How a reading reached the console. A radio reading that a card filled in stays 'radio': it did
-- arrive, so delivery figures still count it.
ALTER TABLE readings ADD COLUMN source TEXT NOT NULL DEFAULT 'radio' CHECK (source IN ('radio', 'card'));

-- A card holds up to 48 readings a day. These keep a time range, and Fleet's radio figures (read
-- every 30 s), from scanning all of them.
CREATE INDEX readings_time ON readings (buoy_id, timestamp_utc);
CREATE INDEX readings_radio ON readings (buoy_id, received_at) WHERE source = 'radio';

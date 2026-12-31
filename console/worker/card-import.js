/* Merging a retrieved SD card into a buoy's readings, the way shore/scout_shore/sd_import.py merges
 * one into the shore station's CSVs: readings the radio never delivered are added, readings it did
 * deliver gain the columns the packet leaves out, a blank cell never erases a value, and nothing is
 * ever deleted, so importing the same card twice changes nothing.
 *
 * The browser reads the card's CSV files and sends their rows here a batch at a time, first with
 * `preview: true` to say what would change. An import is old news: it does not touch when the buoy
 * was last heard, what it reports, which station answers it (routing.js) or the email alerts. */

import { recordOnce } from "./audit.js";
import { parseRow } from "./device.js";

/** One card row, in order (shore/scout_shore/schema.py COLUMNS; a test keeps them equal). */
export const CARD_COLUMNS = ["schema_version", "buoy_id", "timestamp_utc", "record_seq", "temp_c", "turbidity_adc", "turbidity_v",
  "turbidity_fau", "battery_v", "uptime_s", "audio_file", "flags", "soh", "fw_version", "internal_temp_c", "internal_humidity_pct",
  "lvl_anthro_cdb", "lvl_mixed_cdb", "lvl_bio_cdb", "lvl_broad_cdb", "ndsi_e4", "snap_count", "clip_count", "tx_count", "settings_digest"];
/** How many columns each schema version writes, v1 to v5. */
export const CARD_WIDTHS = [14, 16, 23, 24, 25];
export const MAX_CARD_ROWS = 500;
/** Room for MAX_CARD_ROWS full rows; still under the 256 KB every /api/ body is held to (index.js). */
export const CARD_JSON_BYTES = 240 * 1024;
const MAX_CELL = 64;
const TEXT_COLUMNS = new Set(["buoy_id", "timestamp_utc", "audio_file", "flags", "soh", "fw_version", "settings_digest"]);
const NUMBER = /^-?\d+(\.\d+)?$/;
/** Batches of one import make one line in Activity. */
const NOTICE_MS = 10 * 60 * 1000;

const text = (value) => String(value ?? "").trim();
const keyOf = (seq, timestamp) => `${seq}|${timestamp}`;

/** A row's cells → { seq, timestamp, row }, or null when it is not a reading of this buoy. */
function parseCells(cells, buoyId, now) {
  if (!Array.isArray(cells) || !CARD_WIDTHS.includes(cells.length)) return null;
  if (!cells.every((cell) => typeof cell === "string" && cell.length <= MAX_CELL)) return null;
  const row = Object.fromEntries(CARD_COLUMNS.map((name, i) => [name, text(cells[i])]));
  if (!CARD_COLUMNS.every((name) => TEXT_COLUMNS.has(name) || row[name] === "" || NUMBER.test(row[name]))) return null;
  if (row.record_seq === "") return null;
  const parsed = parseRow(row, now);
  return parsed && parsed.buoyId === buoyId ? { seq: parsed.seq, timestamp: parsed.timestamp, row } : null;
}

/** The card's row over the stored one, cell by cell; null when that changes nothing. */
function merge(stored, card) {
  const changes = CARD_COLUMNS.filter((name) => card[name] !== "" && card[name] !== text(stored[name]));
  return changes.length === 0 ? null : { ...stored, ...Object.fromEntries(changes.map((name) => [name, card[name]])) };
}

async function storedRows(db, buoyId, readings) {
  const keys = JSON.stringify(readings.map(({ seq, timestamp }) => [seq, timestamp]));
  const { results } = await db.prepare("SELECT r.record_seq, r.timestamp_utc, r.row_json FROM json_each(?) AS k CROSS JOIN readings AS r " +
    "WHERE r.buoy_id = ? AND r.record_seq = json_extract(k.value, '$[0]') AND r.timestamp_utc = json_extract(k.value, '$[1]')")
    .bind(keys, buoyId).all();
  return new Map(results.map((r) => [keyOf(r.record_seq, r.timestamp_utc), JSON.parse(r.row_json)]));
}

/** One statement for the whole batch, so it is stored entirely or not at all. */
function storeStatement(db, buoyId, readings, now) {
  const values = JSON.stringify(readings.map(({ seq, timestamp, row }) => [seq, timestamp, JSON.stringify(row)]));
  return db.prepare("INSERT INTO readings (buoy_id, record_seq, timestamp_utc, row_json, received_at, source) " +
    "SELECT ?, json_extract(value, '$[0]'), json_extract(value, '$[1]'), json_extract(value, '$[2]'), ?, 'card' FROM json_each(?) WHERE true " +
    "ON CONFLICT (buoy_id, record_seq, timestamp_utc) DO UPDATE SET row_json = excluded.row_json").bind(buoyId, now, values);
}

/**
 * Merge one batch of a card's rows, or with `preview` only count what would change.
 * @param {{ rows?: string[][], preview?: boolean }} body  each row its cells in CARD_COLUMNS order
 * @returns {Promise<{ added: number, completed: number, unchanged: number, skipped: number } | { error: string, status?: number }>}
 */
export async function importCard(db, actor, buoyIdText, body, now = Date.now()) {
  const { rows, preview } = body;
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > MAX_CARD_ROWS) return { error: `Send 1-${MAX_CARD_ROWS} rows at a time.` };
  const buoy = await db.prepare("SELECT buoy_id, label FROM buoys WHERE buoy_id = ?").bind(Number(buoyIdText)).first();
  if (!buoy) return { error: "No such buoy.", status: 404 };
  const parsed = rows.map((cells) => parseCells(cells, buoy.buoy_id, now));
  const readings = [...new Map(parsed.filter(Boolean).map((r) => [keyOf(r.seq, r.timestamp), r])).values()];
  const skipped = parsed.filter((r) => r === null).length;
  if (readings.length === 0) return { added: 0, completed: 0, unchanged: 0, skipped };
  const stored = await storedRows(db, buoy.buoy_id, readings);
  const added = readings.filter((r) => !stored.has(keyOf(r.seq, r.timestamp)));
  const completed = readings.flatMap((r) => {
    const existing = stored.get(keyOf(r.seq, r.timestamp));
    const row = existing && merge(existing, r.row);
    return row ? [{ ...r, row }] : [];
  });
  const changes = [...added, ...completed];
  if (preview !== true && changes.length > 0) {
    await storeStatement(db, buoy.buoy_id, changes, now).run();
    await recordOnce(db, { actor, action: "buoy.card_import", target: buoy.label }, now - NOTICE_MS);
  }
  return { added: added.length, completed: completed.length, unchanged: readings.length - changes.length, skipped };
}

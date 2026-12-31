/* Field log (SCO-344): what someone physically did to a buoy, when they did it, with a note and
 * photos. The time is when the work happened, not when it was typed, because the charts mark it.
 * Everyone signed in reads it; members and admins write it (roles.js, "fieldlog.write"). */

import { record, recordOnce, recordStatement } from "./audit.js";
import { apiError } from "./http.js";
import { sniffImage } from "./report-images.js";
import { guardedDelete, guardedGet, guardedPut } from "./storage.js";

/** The kinds of work; web/src/lib/field-log.ts names them for people, and a test keeps them equal. */
export const FIELD_LOG_KINDS = ["deployed", "retrieved", "inspected", "cleaned", "sd_swapped", "sensor_replaced",
  "reference_reading", "anchor_moved", "other"];
export const MAX_PHOTO_BYTES = 1_000_000;
export const MAX_PHOTOS = 6;
const MAX_NOTE = 2000;
const MAX_ENTRIES = 1000;
/** A phone's clock can run a little ahead of the server's. */
const CLOCK_SLACK_MS = 5 * 60 * 1000;
const EARLIEST = Date.parse("2026-01-01T00:00:00Z");
const PHOTO_NOTICE_MS = 10 * 60 * 1000;

const photoKey = (id) => `field-photos/${id}`;
const snapshot = ({ kind, happened_at: at, note }) => ({ work: kind, done: `${new Date(at).toISOString().slice(0, 16).replace("T", " ")} UTC`, note });

/** @returns {{ values?: { kind: string, happened_at: number, note: string }, error?: string }} */
function validate({ kind, happened_at: at, note }, now) {
  const text = typeof note === "string" ? note.trim() : "";
  if (!FIELD_LOG_KINDS.includes(kind)) return { error: "Pick what was done." };
  if (!Number.isInteger(at) || at < EARLIEST) return { error: "Say when the work was done." };
  if (at > now + CLOCK_SLACK_MS) return { error: "The work can't be in the future. Check the date and time." };
  if (text.length > MAX_NOTE) return { error: `Notes are at most ${MAX_NOTE} characters.` };
  if (kind === "other" && !text) return { error: "Say what was done in the note." };
  return { values: { kind, happened_at: at, note: text } };
}

/** The newest work first, for one buoy or all of them, each entry with its photos' ids. */
export async function listFieldLog(db, buoyId = null) {
  const { results: entries } = await db.prepare("SELECT field_log.id, field_log.buoy_id, kind, happened_at, note, field_log.created_at, updated_at, " +
    "COALESCE(NULLIF(users.name, ''), author_label) AS author FROM field_log LEFT JOIN users ON users.id = author_id " +
    "WHERE ? IS NULL OR buoy_id = ? ORDER BY happened_at DESC, field_log.created_at DESC LIMIT ?").bind(buoyId, buoyId, MAX_ENTRIES).all();
  const { results: photos } = await db.prepare("SELECT field_log_photos.id, entry_id FROM field_log_photos JOIN field_log ON field_log.id = entry_id " +
    "WHERE ? IS NULL OR buoy_id = ? ORDER BY field_log_photos.created_at, field_log_photos.id").bind(buoyId, buoyId).all();
  const byEntry = Map.groupBy(photos, (photo) => photo.entry_id);
  return entries.map((entry) => ({ ...entry, photos: (byEntry.get(entry.id) ?? []).map((photo) => photo.id) }));
}

const findEntry = (db, id) => db.prepare("SELECT field_log.*, buoys.label FROM field_log JOIN buoys USING (buoy_id) WHERE id = ?").bind(id).first();
const GONE = { error: "That log entry is gone. Reload the page." };

export async function addFieldLogEntry(db, actor, buoyId, body, now = Date.now()) {
  const { values, error } = validate(body, now);
  if (error) return { error };
  const buoy = await db.prepare("SELECT buoy_id, label FROM buoys WHERE buoy_id = ?").bind(Number(buoyId)).first();
  if (!buoy) return { error: "No such buoy." };
  const id = crypto.randomUUID();
  await db.batch([
    db.prepare("INSERT INTO field_log (id, buoy_id, kind, happened_at, note, author_id, author_label, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(id, buoy.buoy_id, values.kind, values.happened_at, values.note, actor.id, actor.label, now, now),
    recordStatement(db, { actor, action: "buoy.log_add", target: buoy.label, after: { ...snapshot(values), note: values.note || undefined } }),
  ]);
  return { id };
}

export async function editFieldLogEntry(db, actor, id, body, now = Date.now()) {
  const entry = await findEntry(db, id);
  if (!entry) return GONE;
  const { values, error } = validate(body, now);
  if (error) return { error };
  const [before, after] = [snapshot(entry), snapshot(values)];
  if (entry.happened_at === values.happened_at && JSON.stringify(before) === JSON.stringify(after)) return {};
  await db.batch([
    db.prepare("UPDATE field_log SET kind = ?, happened_at = ?, note = ?, updated_at = ? WHERE id = ?")
      .bind(values.kind, values.happened_at, values.note, now, id),
    recordStatement(db, { actor, action: "buoy.log_edit", target: entry.label, before, after }),
  ]);
  return {};
}

async function photoKeys(db, where, value) {
  const { results } = await db.prepare(`SELECT field_log_photos.id FROM field_log_photos JOIN field_log ON field_log.id = entry_id WHERE ${where} = ?`).bind(value).all();
  return results.map((photo) => photoKey(photo.id));
}

/** The files of a buoy's whole log, read before the buoy is deleted and its rows go with it. */
export const buoyPhotoKeys = (db, buoyId) => photoKeys(db, "field_log.buoy_id", Number(buoyId));

export async function deleteFieldLogEntry(env, actor, id) {
  const entry = await findEntry(env.DB, id);
  if (!entry) return GONE;
  const keys = await photoKeys(env.DB, "field_log.id", id);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM field_log WHERE id = ?").bind(id),
    recordStatement(env.DB, { actor, action: "buoy.log_delete", target: entry.label, before: snapshot(entry) }),
  ]);
  await guardedDelete(env, keys);
  return {};
}

/** @returns {Promise<{ id?: string, error?: string }>} */
export async function addFieldLogPhoto(env, actor, entryId, body, now = Date.now()) {
  const bytes = new Uint8Array(body);
  if (bytes.length > MAX_PHOTO_BYTES) return { error: "Photos are at most 1 MB. Make it smaller and try again." };
  const type = sniffImage(bytes);
  if (!type) return { error: "Only PNG and JPEG photos can be added." };
  const entry = await findEntry(env.DB, entryId);
  if (!entry) return GONE;
  const full = { error: `An entry holds ${MAX_PHOTOS} photos. Remove one first.` };
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM field_log_photos WHERE entry_id = ?").bind(entryId).first();
  if (n >= MAX_PHOTOS) return full;
  const id = crypto.randomUUID();
  const stored = await guardedPut(env, photoKey(id), bytes, now);
  if (stored.error) return stored;
  // The limit is checked again as part of the insert, so uploads at the same moment cannot pass it together.
  const { meta } = await env.DB.prepare("INSERT INTO field_log_photos (id, entry_id, content_type, bytes, created_at) SELECT ?, id, ?, ?, ? FROM field_log " +
    "WHERE id = ? AND (SELECT COUNT(*) FROM field_log_photos WHERE entry_id = ?) < ?").bind(id, type, bytes.length, now, entryId, entryId, MAX_PHOTOS).run();
  if (meta.changes === 0) {
    await guardedDelete(env, [photoKey(id)]);
    return full;
  }
  // One line in Activity for a visit's photos, not one for each.
  await recordOnce(env.DB, { actor, action: "buoy.log_photo", target: entry.label }, now - PHOTO_NOTICE_MS);
  return { id };
}

export async function deleteFieldLogPhoto(env, actor, id) {
  const photo = await env.DB.prepare("SELECT field_log_photos.id, label FROM field_log_photos JOIN field_log ON field_log.id = entry_id " +
    "JOIN buoys USING (buoy_id) WHERE field_log_photos.id = ?").bind(id).first();
  if (!photo) return { error: "That photo is gone. Reload the page." };
  await env.DB.prepare("DELETE FROM field_log_photos WHERE id = ?").bind(id).run();
  await record(env.DB, { actor, action: "buoy.log_photo_delete", target: photo.label });
  await guardedDelete(env, [photoKey(id)]);
  return {};
}

/** The photo itself, for anyone signed in. Cached in the browser for a day; the id never changes. */
export async function serveFieldLogPhoto(env, id) {
  const row = await env.DB.prepare("SELECT content_type FROM field_log_photos WHERE id = ?").bind(id).first();
  if (!row) return apiError("No such photo.", 404);
  const got = await guardedGet(env, photoKey(id));
  if (got.error) return apiError(got.error, 404);
  return new Response(got.object.body, { headers: {
    "Content-Type": row.content_type, "Cache-Control": "private, max-age=86400, immutable", "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'",
  } });
}

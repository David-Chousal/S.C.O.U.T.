/* The readings shore stations push (device.js stores them), read back newest first for the
 * Readings page and the REST API. Each row comes back as the schema row the station sent, plus
 * `source`: "radio", or "card" when it came only from an imported SD card (card-import.js).
 * The REST API pages through them with a cursor and can answer in CSV. */

import { b64url, fromB64url } from "./crypto.js";
import { csvText, ID_COLUMNS, REPORT_COLUMNS } from "./reports.js";

const MAX_LIMIT = 1000;
const DEFAULT_LIMIT = 200;
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

const CURSOR = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)\|(\d{1,15})$/;
const CSV_COLUMNS = [...ID_COLUMNS, ...REPORT_COLUMNS, "source"];

/** ?from=&to=&limit= → a query, or { error } naming what is wrong. */
export function readingsQuery(params) {
  const from = params.get("from") || "";
  const to = params.get("to") || "";
  const limitText = params.get("limit");
  const limit = limitText === null ? DEFAULT_LIMIT : Number(limitText);
  if ((from && !TIMESTAMP.test(from)) || (to && !TIMESTAMP.test(to))) {
    return { error: "from and to are UTC times like 2026-10-30T08:10:00Z." };
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) return { error: `limit is 1-${MAX_LIMIT}.` };
  return { from, to, limit };
}

export async function listReadings(db, buoyId, { from = "", to = "", limit = DEFAULT_LIMIT } = {}) {
  const { results } = await db
    .prepare("SELECT row_json, source FROM readings WHERE buoy_id = ? AND timestamp_utc >= ? AND timestamp_utc <= ? " +
      "ORDER BY timestamp_utc DESC, record_seq DESC LIMIT ?")
    .bind(Number(buoyId), from, to || "9999", limit)
    .all();
  return results.map((r) => ({ ...JSON.parse(r.row_json), source: r.source }));
}

/** The place after a reading, as an opaque string. A page starts after the last reading sent rather
 * than at a row number, so readings that arrive in between are never repeated or skipped. */
const cursorAfter = (row) => b64url(new TextEncoder().encode(`${row.timestamp_utc}|${row.record_seq}`));

function readCursor(text) {
  try {
    const match = CURSOR.exec(new TextDecoder().decode(fromB64url(text)));
    return match && { at: match[1], seq: Number(match[2]) };
  } catch {
    return null;
  }
}

/** The REST API's query: readingsQuery plus ?cursor= and ?format=json|csv. */
export function pageQuery(params) {
  const query = readingsQuery(params);
  if (query.error) return query;
  const format = params.get("format") ?? "json";
  if (format !== "json" && format !== "csv") return { error: "format is json or csv." };
  const text = params.get("cursor");
  const after = text ? readCursor(text) : null;
  if (text && !after) return { error: "That cursor is not one this API gave out. Send next_cursor back unchanged." };
  return { ...query, format, after };
}

/** One page of readings, newest first, and the cursor for the next page (null on the last). */
export async function readingsPage(db, buoyId, { from, to, limit, after }) {
  const { results } = await db
    .prepare("SELECT row_json, source, timestamp_utc, record_seq FROM readings " +
      "WHERE buoy_id = ?1 AND timestamp_utc >= ?2 AND timestamp_utc <= ?3 " +
      "AND (?4 IS NULL OR timestamp_utc < ?4 OR (timestamp_utc = ?4 AND record_seq < ?5)) " +
      "ORDER BY timestamp_utc DESC, record_seq DESC LIMIT ?6")
    .bind(Number(buoyId), from, after && (!to || after.at < to) ? after.at : to || "9999", after?.at ?? null, after?.seq ?? null, limit + 1)
    .all();
  const rows = results.slice(0, limit);
  return {
    readings: rows.map((row) => ({ ...JSON.parse(row.row_json), source: row.source })),
    nextCursor: results.length > limit ? cursorAfter(rows.at(-1)) : null,
  };
}

export const readingsCsv = (readings) => csvText(CSV_COLUMNS, readings);

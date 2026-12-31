/* Open problems: what needs a person right now, for the whole team, on the Dashboard.
 *
 * Unlike the email alerts (alerts/), nobody sets these up and everyone sees the same list. Nothing
 * is stored but who said "I'm on it": each read works the problems out again from the buoys' newest
 * packets and the stations' last check-ins, so a problem clears by itself once it is fixed. */

import { recordStatement } from "./audit.js";
import { health, lastHeard } from "./buoy-health.js";
import { listBuoys } from "./fleet.js";

const HOUR_MS = 3600 * 1000;
/** A station checks in about once a minute; past this, Stations no longer calls it Live. */
export const STATION_OFFLINE_MS = 2 * HOUR_MS;
/** Flags and device faults that need someone; web/src/lib/dashboard/metrics.ts ISSUES calls the same
 * ones "failed", and a test keeps them equal. */
export const PROBLEM_FLAGS = ["TEMP_TIMEOUT", "BATT_LOW_SKIP_TX", "HUMIDITY_HIGH", "HUMIDITY_FAIL", "FW_ROLLED_BACK", "SD_INIT_FAIL", "LORA_INIT_FAIL"];
const PACKETS_BACK = 30;
const CLEARED = { error: "That problem has cleared. Reload the page.", status: 409 };

const codesIn = (row) => `${row.flags ?? ""}|${row.soh ?? ""}`.split("|");

/** The faults in a buoy's newest packet, each with the first of the packets in a row that carried it. */
async function flagProblems(db, buoy) {
  const newestFirst = buoy.clock_lost ? "received_at" : "timestamp_utc";
  const { results } = await db.prepare("SELECT timestamp_utc, received_at, json_extract(row_json, '$.flags') AS flags, json_extract(row_json, '$.soh') AS soh " +
    `FROM readings WHERE buoy_id = ? AND source = 'radio' ORDER BY ${newestFirst} DESC LIMIT ?`).bind(buoy.buoy_id, PACKETS_BACK).all();
  if (results.length === 0) return [];
  const newest = codesIn(results[0]);
  return PROBLEM_FLAGS.filter((flag) => newest.includes(flag)).map((flag) => {
    const clear = results.findIndex((row) => !codesIn(row).includes(flag));
    const first = results[(clear === -1 ? results.length : clear) - 1];
    return { key: `buoy:${buoy.buoy_id}:${flag}`, kind: "flag", flag, buoy_id: buoy.buoy_id, name: buoy.label,
      since: buoy.clock_lost ? first.received_at : Date.parse(first.timestamp_utc) };
  });
}

async function buoyProblems(db, buoy, now) {
  const silent = health(buoy, now) === "silent"
    ? [{ key: `buoy:${buoy.buoy_id}:silent`, kind: "silent", flag: null, buoy_id: buoy.buoy_id, name: buoy.label, since: lastHeard(buoy) }] : [];
  return [...silent, ...(await flagProblems(db, buoy))];
}

async function stationProblems(db, now) {
  const { results } = await db.prepare("SELECT id, name, last_seen_at FROM devices WHERE revoked_at IS NULL AND last_seen_at < ? ORDER BY last_seen_at")
    .bind(now - STATION_OFFLINE_MS).all();
  return results.map((d) => ({ key: `station:${d.id}:offline`, kind: "station", flag: null, buoy_id: null, name: d.name, since: d.last_seen_at }));
}

/** Every problem open right now: stations first, since one that is off explains its silent buoys. */
async function openProblems(db, now) {
  const buoys = (await listBuoys(db, now)).filter((b) => !b.disconnected_at);
  return [...(await stationProblems(db, now)), ...(await Promise.all(buoys.map((b) => buoyProblems(db, b, now)))).flat()];
}

export async function listProblems(db, user, now = Date.now()) {
  const problems = await openProblems(db, now);
  const { results } = await db.prepare("SELECT key, user_id, claimed_at, COALESCE(NULLIF(u.name, ''), u.email) AS name FROM problem_claims " +
    "JOIN users u ON u.id = user_id").all();
  const claims = new Map(results.map((c) => [c.key, { name: c.name, mine: c.user_id === user.id, at: c.claimed_at }]));
  return problems.map((problem) => ({ ...problem, claim: claims.get(problem.key) ?? null }));
}

const describe = (problem) => ({ problem: problem.kind === "flag" ? problem.flag : problem.kind });

/** "I'm on it". Taking over from someone else is allowed: they may be unable to finish. */
export async function claimProblem(db, actor, key, now = Date.now()) {
  const problem = (await openProblems(db, now)).find((p) => p.key === key);
  if (!problem) return CLEARED;
  await db.batch([
    db.prepare("INSERT INTO problem_claims (key, user_id, claimed_at) VALUES (?, ?, ?) " +
      "ON CONFLICT (key) DO UPDATE SET user_id = excluded.user_id, claimed_at = excluded.claimed_at").bind(problem.key, actor.id, now),
    recordStatement(db, { actor, action: "problem.claim", target: problem.name, after: describe(problem) }),
  ]);
  return {};
}

export async function releaseProblem(db, actor, key, now = Date.now()) {
  const { meta } = await db.prepare("DELETE FROM problem_claims WHERE key = ? AND user_id = ?").bind(String(key ?? ""), actor.id).run();
  if (!meta.changes) return { error: "Someone else is on that one now. Reload the page.", status: 409 };
  const problem = (await openProblems(db, now)).find((p) => p.key === key);
  if (problem) await recordStatement(db, { actor, action: "problem.release", target: problem.name, after: describe(problem) }).run();
  return {};
}

/** Hourly: forget who was on problems that have cleared, so the next one starts unclaimed. */
export async function pruneClaims(db, now = Date.now()) {
  const open = JSON.stringify((await openProblems(db, now)).map((p) => p.key));
  await db.prepare("DELETE FROM problem_claims WHERE key NOT IN (SELECT value FROM json_each(?))").bind(open).run();
}

/* Deciding which alerts fire (SCO-301, ADR-0015).
 *
 *   on ingest (device.js, after the readings are stored): threshold and flag rules, against each
 *     buoy's newest trusted row in the push
 *   on ingest, too: bleaching rules (ADR-0017), against the CRW alert level of each pushed buoy's
 *     newest daily mean, recomputed from its stored readings
 *   hourly cron (index.js): silence and shore-station rules, plus clearing out spent off links
 *
 * A rule fires on the transition into breach, re-arms when the value clears the line by the
 * metric's margin (catalog.js), and, if it has a reminder interval, reminds while it stays in
 * breach. A person's own rules count while they are a member or admin with the master switch on; a
 * team rule is judged once for each person who gets it. Disconnected buoys never alert. Each person gets one email per run (send.js). */

import { sendAlerts } from "./send.js";
import { deliveryOf, GETS_RULE, holdReason } from "./delivery.js";
import { BLEACHING_MARGIN_LEVELS, METRICS } from "./catalog.js";
import { buoyHeatStress } from "../heat-stress-view.js";

const HOUR_MS = 3600 * 1000;
// Must match the hourly entry in wrangler.toml [triggers] crons. index.js routes on it.
export const HOURLY_CRON = "0 * * * *";
const HISTORY_DAYS = 90;

/** Is the observation in breach? A firing threshold rule stays in breach until the value is back
 * past the line by the metric's margin, so a value hovering at the line does not flap. */
export function breached(rule, observed, firing) {
  if (rule.kind === "flag") return observed === true;
  if (rule.kind === "silence" || rule.kind === "station") return observed > rule.value;
  // Never below Watch (1): every level is ≥ 0, so a firing Watch rule would otherwise never clear.
  if (rule.kind === "bleaching") return observed >= (firing ? Math.max(1, rule.value - BLEACHING_MARGIN_LEVELS) : rule.value);
  const margin = firing ? METRICS[rule.metric].margin : 0;
  return rule.op === "above" ? observed > rule.value - margin : observed < rule.value + margin;
}

/** The next state of one (rule, buoy) and the email it calls for, if any. Pure. */
export function decide(rule, state, observed, now) {
  const firing = Boolean(state?.firing);
  const lastSent = state?.last_sent_at ?? null;
  // A new episode starts with no send on record; sendAlerts stamps it once the email goes out.
  if (!breached(rule, observed, firing)) return { firing: 0, since: null, lastSent: null, event: null };
  if (!firing) return { firing: 1, since: now, lastSent: null, event: "alert" };
  const due = rule.remind_hours && now - (lastSent ?? state.since ?? now) >= rule.remind_hours * HOUR_MS;
  return { firing: 1, since: state.since, lastSent, event: due ? "reminder" : null };
}

/** Rules that may alert right now: enabled, of a kind, one row for each person it emails (`to_user`). */
async function liveRules(db, kinds) {
  const { results } = await db.prepare(
    "SELECT r.*, u.id AS to_user, u.email AS to_email FROM alert_rules r JOIN users u ON u.id = r.user_id OR r.user_id IS NULL " +
    `LEFT JOIN alert_prefs p ON p.user_id = u.id WHERE r.enabled = 1 AND ${GETS_RULE} AND r.kind IN (${kinds.map(() => "?").join(", ")})`)
    .bind(...kinds).all();
  return results;
}

async function statesOf(db, rules) {
  if (rules.length === 0) return new Map();
  const { results } = await db.prepare("SELECT s.* FROM alert_state s JOIN alert_rules r ON r.id = s.rule_id WHERE r.enabled = 1").all();
  return new Map(results.map((s) => [`${s.rule_id}:${s.user_id}:${s.buoy_id}:${s.device_id}`, s]));
}

/** Store every decision and email each person what fired. `checks`: { rule, buoy, observed, at, clockLost }.
 * A station rule's `buoy` is the station: { buoy_id: 0, device_id, label }. */
async function apply(env, checks, now) {
  const db = env.DB;
  const states = await statesOf(db, checks.map((c) => c.rule));
  const upserts = [];
  const byUser = new Map();
  for (const check of checks) {
    const deviceId = check.buoy.device_id ?? "";
    const state = states.get(`${check.rule.id}:${check.rule.to_user}:${check.buoy.buoy_id}:${deviceId}`);
    const next = decide(check.rule, state, check.observed, now);
    upserts.push(db.prepare("INSERT INTO alert_state (rule_id, user_id, buoy_id, device_id, firing, since, last_sent_at, last_value) VALUES (?, ?, ?, ?, ?, ?, ?, ?) " +
      "ON CONFLICT (rule_id, user_id, buoy_id, device_id) DO UPDATE SET firing = excluded.firing, since = excluded.since, last_sent_at = excluded.last_sent_at, last_value = excluded.last_value, " +
      // A held email belongs to one episode: it goes when that one clears.
      "held = CASE WHEN excluded.since IS alert_state.since THEN alert_state.held ELSE 0 END")
      .bind(check.rule.id, check.rule.to_user, check.buoy.buoy_id, deviceId, next.firing, next.since, next.lastSent, typeof check.observed === "number" ? check.observed : null));
    if (!next.event) continue;
    const user = byUser.get(check.rule.to_user) ?? { user: { id: check.rule.to_user, email: check.rule.to_email }, events: [] };
    user.events.push({ rule: check.rule, buoy: check.buoy, value: check.observed, at: check.at, kind: next.event, clockLost: check.clockLost,
      day: check.day, dhw: check.dhw });
    byUser.set(check.rule.to_user, user);
  }
  if (upserts.length) await db.batch(upserts);
  for (const { user, events } of byUser.values()) await sendAlerts(env, user, events, now);
}

/** The row each buoy is judged on: its newest trusted row, or, when every row in the push lost its
 * clock, the last one in push order (as device.js updateReported does), judged by arrival time. */
function newestPerBuoy(kept) {
  const trusted = new Map();
  const lost = new Map();
  for (const [p, row] of kept) {
    if (p.clockLost) lost.set(p.buoyId, { p, row });
    else if (!trusted.has(p.buoyId) || p.timestamp > trusted.get(p.buoyId).p.timestamp) trusted.set(p.buoyId, { p, row });
  }
  return new Map([...lost, ...trusted]);
}

function observe(rule, row) {
  if (rule.kind === "flag") return String(row.flags || "").split("|").includes(rule.metric);
  const raw = row[rule.metric];
  if (raw === null || raw === undefined || raw === "" || typeof raw === "boolean") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/** Threshold and flag rules after a push. `kept`: [parsed, row] pairs already stored. */
export async function alertsOnIngest(env, kept, now = Date.now()) {
  if (kept.length === 0) return;
  // A bleaching failure must not hold back the threshold and flag checks below.
  try {
    await bleachingOnIngest(env, new Set(kept.map(([p]) => p.buoyId)), now);
  } catch (error) {
    const code = typeof error?.code === "string" ? error.code : error?.name ?? "unknown";
    console.error(`console: bleaching alerts not checked: ${String(code).slice(0, 64)}`);
  }
  const rules = await liveRules(env.DB, ["threshold", "flag"]);
  if (rules.length === 0) return;
  const newest = newestPerBuoy(kept);
  const { results: buoys } = await env.DB.prepare("SELECT buoy_id, label, reported_at, disconnected_at FROM buoys").all();
  const judged = [];
  for (const buoy of buoys) {
    const pick = newest.get(buoy.buoy_id);
    if (!pick || buoy.disconnected_at) continue;
    const at = pick.p.clockLost ? now : Date.parse(pick.p.timestamp);
    // A late push of older rows never alerts: only the buoy's newest reading counts.
    if (!pick.p.clockLost && buoy.reported_at !== null && at < buoy.reported_at) continue;
    judged.push({ buoy: { buoy_id: buoy.buoy_id, label: buoy.label }, row: pick.row, at, clockLost: pick.p.clockLost });
  }
  const checks = rules.flatMap((rule) => judged
    .filter((j) => rule.buoy_id === null || rule.buoy_id === j.buoy.buoy_id)
    .map((j) => ({ rule, buoy: j.buoy, observed: observe(rule, j.row), at: j.at, clockLost: j.clockLost }))
    .filter((c) => c.observed !== null));
  await apply(env, checks, now);
}

// A daily mean older than this is not "now": a buoy that went quiet does not keep alerting on old heat.
const BLEACHING_MAX_DAYS_OLD = 1;

/** Bleaching rules after a push: each pushed, connected buoy with an MMM, judged on its newest day. */
export async function bleachingOnIngest(env, buoyIds, now = Date.now()) {
  if (buoyIds.size === 0) return;
  const rules = await liveRules(env.DB, ["bleaching"]);
  if (rules.length === 0) return;
  const { results: buoys } = await env.DB.prepare("SELECT * FROM buoys WHERE disconnected_at IS NULL AND mmm_c IS NOT NULL").all();
  const judged = [];
  for (const buoy of buoys.filter((b) => buoyIds.has(b.buoy_id))) {
    const stress = await buoyHeatStress(env.DB, buoy, now);
    const current = stress.current;
    if (!current || current.days_old > BLEACHING_MAX_DAYS_OLD) continue;
    judged.push({ buoy: { buoy_id: buoy.buoy_id, label: buoy.label }, current });
  }
  const checks = rules.flatMap((rule) => judged
    .filter((j) => rule.buoy_id === null || rule.buoy_id === j.buoy.buoy_id)
    .map((j) => ({ rule, buoy: j.buoy, observed: j.current.level, at: Date.parse(`${j.current.day}T00:00:00Z`), clockLost: false,
      day: j.current.day, dhw: j.current.dhw })));
  await apply(env, checks, now);
}

/** The hourly cron: tidying up, silence and station rules, then the emails that waited for a pause or quiet
 * hours to end. */
export async function alertsHourly(env, now = Date.now()) {
  const db = env.DB;
  await db.batch([
    db.prepare("DELETE FROM alert_off_links WHERE expires_at <= ? OR used_at IS NOT NULL").bind(now),
    db.prepare("DELETE FROM alert_history WHERE at < ?").bind(now - HISTORY_DAYS * 24 * HOUR_MS),
  ]);
  await silenceChecks(env, now);
  await stationChecks(env, now);
  await sendHeld(env, now);
}

/** Alerts held in send.js, for people whose emails no longer wait, if the buoy or station is still in breach. */
async function sendHeld(env, now) {
  const db = env.DB;
  const { results } = await db.prepare(
    "SELECT r.*, s.buoy_id AS held_buoy, s.device_id AS held_device, s.since AS held_since, s.last_value, COALESCE(b.label, d.name) AS label, u.id AS to_user, u.email AS to_email FROM alert_state s " +
    "JOIN alert_rules r ON r.id = s.rule_id JOIN users u ON u.id = s.user_id LEFT JOIN alert_prefs p ON p.user_id = u.id " +
    "LEFT JOIN buoys b ON b.buoy_id = s.buoy_id AND b.disconnected_at IS NULL LEFT JOIN devices d ON d.id = s.device_id AND d.revoked_at IS NULL " +
    `WHERE s.held = 1 AND s.firing = 1 AND r.enabled = 1 AND ${GETS_RULE} AND COALESCE(b.buoy_id, d.id) IS NOT NULL`).all();
  for (const userId of new Set(results.map((row) => row.to_user))) {
    if (holdReason(await deliveryOf(db, userId), now)) continue;
    const mine = results.filter((row) => row.to_user === userId);
    // Cleared first: like any alert, it is tried once, and the history says if it could not go.
    await db.batch(mine.map((row) => db.prepare("UPDATE alert_state SET held = 0 WHERE rule_id = ? AND user_id = ? AND buoy_id = ? AND device_id = ?").bind(row.id, userId, row.held_buoy, row.held_device)));
    await sendAlerts(env, { id: userId, email: mine[0].to_email }, mine.map((row) => ({
      rule: row, buoy: { buoy_id: row.held_buoy, device_id: row.held_device, label: row.label }, value: row.last_value, at: row.held_since, kind: "alert", held: true })), now);
  }
}

/** Silence rules against each connected buoy's last packet. */
async function silenceChecks(env, now) {
  const db = env.DB;
  const rules = await liveRules(db, ["silence"]);
  if (rules.length === 0) return;
  const { results: buoys } = await db
    .prepare("SELECT buoy_id, label, last_seen_at FROM buoys WHERE disconnected_at IS NULL AND last_seen_at IS NOT NULL").all();
  const checks = rules.flatMap((rule) => buoys
    .filter((b) => rule.buoy_id === null || rule.buoy_id === b.buoy_id)
    .map((b) => ({ rule, buoy: { buoy_id: b.buoy_id, label: b.label }, observed: (now - b.last_seen_at) / HOUR_MS, at: b.last_seen_at })));
  await apply(env, checks, now);
}

/** Station rules against each station's last check-in. One that has never connected is not offline. */
async function stationChecks(env, now) {
  const rules = await liveRules(env.DB, ["station"]);
  if (rules.length === 0) return;
  const { results: stations } = await env.DB.prepare("SELECT id, name, last_seen_at FROM devices WHERE revoked_at IS NULL AND last_seen_at IS NOT NULL").all();
  await apply(env, rules.flatMap((rule) => stations.map((d) => ({
    rule, buoy: { buoy_id: 0, device_id: d.id, label: d.name }, observed: (now - d.last_seen_at) / HOUR_MS, at: d.last_seen_at }))), now);
}

/* When a person's alert emails may go out: a pause, quiet hours, and the Monday summary's switch.
 * An alert that fires while emails wait is held, not lost: the hourly check (evaluate.js) sends it
 * afterwards if the buoy is still in that state. */

import { record } from "../audit.js";

const HOUR_MS = 3600 * 1000;
export const PAUSE_HOURS = [0, 1, 8, 24, 168];
const EMPTY = { paused_until: null, quiet_start: null, quiet_end: null, quiet_zone: null, weekly_summary: 0 };

/** SQL: whether user `u` (their prefs `p`, which may be missing) gets rule `r` by email. A person's own
 * rules need their switch on; a team rule (no owner) reaches everyone who has not turned those off. */
export const GETS_RULE = "u.disabled = 0 AND u.role IN ('member', 'admin') AND " +
  "CASE WHEN r.user_id IS NULL THEN COALESCE(p.team, 1) ELSE COALESCE(p.enabled, 0) END = 1";

export async function deliveryOf(db, userId) {
  return (await db.prepare("SELECT paused_until, quiet_start, quiet_end, quiet_zone, weekly_summary FROM alert_prefs WHERE user_id = ?")
    .bind(userId).first()) ?? EMPTY;
}

export function publicDelivery(prefs, now) {
  return {
    paused_until: prefs.paused_until > now ? prefs.paused_until : null,
    quiet: prefs.quiet_start === null ? null : { start: prefs.quiet_start, end: prefs.quiet_end, zone: prefs.quiet_zone },
    weekly_summary: Boolean(prefs.weekly_summary),
  };
}

function hourIn(zone, now) {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "2-digit", hourCycle: "h23" }).format(now));
}

/** Why this person's alert emails wait right now, or null. */
export function holdReason(prefs, now) {
  if (prefs.paused_until > now) return "alerts are paused";
  if (prefs.quiet_start === null) return null;
  const hour = hourIn(prefs.quiet_zone, now);
  const { quiet_start: start, quiet_end: end } = prefs;
  const quiet = start < end ? hour >= start && hour < end : hour >= start || hour < end;
  return quiet ? "quiet hours" : null;
}

function validZone(zone) {
  if (typeof zone !== "string" || zone.length > 64) return false;
  try {
    return Boolean(new Intl.DateTimeFormat("en-US", { timeZone: zone }));
  } catch {
    return false;
  }
}

const isHour = (value) => Number.isInteger(value) && value >= 0 && value <= 23;

function quietColumns(quiet) {
  if (quiet === null) return { quiet_start: null, quiet_end: null, quiet_zone: null };
  if (!quiet || !isHour(quiet.start) || !isHour(quiet.end)) return { error: "Pick a start and an end hour." };
  if (quiet.start === quiet.end) return { error: "Quiet hours need a different start and end. To stop every email, pause alerts instead." };
  if (!validZone(quiet.zone)) return { error: "Pick a time zone." };
  return { quiet_start: quiet.start, quiet_end: quiet.end, quiet_zone: quiet.zone };
}

/** Change any of: { pause_hours, quiet, weekly_summary }. */
export async function setDelivery(db, actor, body, now = Date.now()) {
  const change = {};
  if (body.pause_hours !== undefined) {
    if (!PAUSE_HOURS.includes(body.pause_hours)) return { error: "Pick how long to pause." };
    change.paused_until = body.pause_hours ? now + body.pause_hours * HOUR_MS : null;
  }
  if (body.quiet !== undefined) {
    const quiet = quietColumns(body.quiet);
    if (quiet.error) return quiet;
    Object.assign(change, quiet);
  }
  if (body.weekly_summary !== undefined) {
    if (typeof body.weekly_summary !== "boolean") return { error: "Turn the summary on or off." };
    change.weekly_summary = body.weekly_summary ? 1 : 0;
  }
  const columns = Object.keys(change);
  if (columns.length === 0) return { error: "Nothing to change." };
  // The columns come from the fixed names above, never from the request.
  await db.prepare(`INSERT INTO alert_prefs (user_id, enabled, updated_at, ${columns.join(", ")}) VALUES (?, 0, ?${", ?".repeat(columns.length)}) ` +
    `ON CONFLICT (user_id) DO UPDATE SET updated_at = excluded.updated_at, ${columns.map((c) => `${c} = excluded.${c}`).join(", ")}`)
    .bind(actor.id, now, ...Object.values(change)).run();
  await record(db, { actor, action: "alert.delivery", target: actor.label, after: change });
  return publicDelivery(await deliveryOf(db, actor.id), now);
}

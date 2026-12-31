/* The Monday summary: one email a week, for members and admins who turned it on, saying how each
 * connected buoy did over the last 7 days. Runs from the daily cron (index.js) and counts toward
 * the alert emails' daily caps (send.js). */

import { record } from "../audit.js";
import { emailHtml } from "../mail-layout.js";
import { configured, deliver, maskEmail } from "../mail.js";
import { capsOf, emailsToday } from "./send.js";

const DAY_MS = 24 * 3600 * 1000;
const MONDAY = 1;

const utc = (ms) => `${new Date(ms).toISOString().slice(0, 16).replace("T", " ")} UTC`;

async function buoyWeeks(db, since) {
  const { results } = await db.prepare(
    "SELECT b.buoy_id, b.label, b.last_seen_at, " +
    "(SELECT COUNT(*) FROM readings r WHERE r.buoy_id = b.buoy_id AND r.source = 'radio' AND r.received_at >= ?) AS readings, " +
    "(SELECT json_extract(r.row_json, '$.battery_v') FROM readings r WHERE r.buoy_id = b.buoy_id ORDER BY r.timestamp_utc DESC LIMIT 1) AS battery_v " +
    "FROM buoys b WHERE b.disconnected_at IS NULL ORDER BY b.buoy_id").bind(since).all();
  return results;
}

async function alertCounts(db, userId, since) {
  const { results } = await db.prepare("SELECT buoy_id, COUNT(*) AS n FROM alert_history WHERE user_id = ? AND at >= ? AND kind = 'alert' GROUP BY buoy_id")
    .bind(userId, since).all();
  return new Map(results.map((row) => [row.buoy_id, row.n]));
}

function facts(buoy, alerts) {
  const volts = buoy.battery_v === null || buoy.battery_v === "" ? NaN : Number(buoy.battery_v);
  return [["Readings", String(buoy.readings)], ["Last heard", buoy.last_seen_at ? utc(buoy.last_seen_at) : "Never"],
    ["Battery", Number.isFinite(volts) ? `${volts.toFixed(2)} V` : "Not reported"], ["Your alerts", String(alerts.get(buoy.buoy_id) ?? 0)]];
}

export function weeklyMessage(env, buoys, alerts, now) {
  const tab = new URL("/settings/?tab=notifications", env.APP_URL).toString();
  const day = (ms) => new Date(ms).toISOString().slice(0, 10);
  const intro = `How each buoy did from ${day(now - 7 * DAY_MS)} to ${day(now)} UTC.`;
  const notes = ["You get this on Mondays because you turned on the weekly summary. Turn it off on the console's Notifications tab:", tab];
  const open = { label: "Open the Dashboard", href: new URL("/dashboard/", env.APP_URL).toString() };
  const groups = buoys.map((buoy) => ({ title: buoy.label, facts: facts(buoy, alerts) }));
  return {
    subject: "Your weekly S.C.O.U.T. summary",
    text: ["Your weekly summary", "", intro, "",
      ...groups.flatMap((g) => [g.title, ...g.facts.map(([label, value]) => `  ${label}: ${value}`), ""]),
      `${open.label}: ${open.href}`, "", ...notes].join("\n"),
    html: emailHtml({ title: "Your weekly summary", intro: [intro], groups, action: open, notes }),
  };
}

async function sendOne(env, user, buoys, now) {
  const db = env.DB;
  const used = await emailsToday(db, user.id, now);
  const caps = capsOf(env);
  let status = "sent";
  if (used.mine >= caps.person || used.total >= caps.total) {
    status = "rate_limited";
  } else {
    try {
      await deliver(env, { to: user.email, ...weeklyMessage(env, buoys, await alertCounts(db, user.id, now - 7 * DAY_MS), now) });
    } catch (error) {
      status = "failed";
      console.error(`console: summary.email not sent: ${typeof error?.code === "string" ? error.code.slice(0, 64) : "unknown"}`);
    }
  }
  if (status === "sent") await db.prepare("UPDATE alert_prefs SET summary_sent_at = ? WHERE user_id = ?").bind(now, user.id).run();
  await record(db, { actor: { id: user.id, label: "weekly summary" }, action: "summary.email", target: maskEmail(user.email), after: { status } });
}

export async function weeklySummary(env, now = Date.now()) {
  if (new Date(now).getUTCDay() !== MONDAY || !configured(env)) return;
  const { results: people } = await env.DB.prepare(
    "SELECT u.id, u.email FROM alert_prefs p JOIN users u ON u.id = p.user_id WHERE p.weekly_summary = 1 AND u.disabled = 0 " +
    "AND u.role IN ('member', 'admin') AND (p.summary_sent_at IS NULL OR p.summary_sent_at < ?)").bind(now - 6 * DAY_MS).all();
  if (people.length === 0) return;
  const buoys = await buoyWeeks(env.DB, now - 7 * DAY_MS);
  if (buoys.length === 0) return;
  for (const user of people) await sendOne(env, user, buoys, now);
}

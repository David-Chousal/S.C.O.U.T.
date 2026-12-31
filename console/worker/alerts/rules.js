/* Each person's alert rules and master switch (SCO-301, ADR-0015), the team's rules, and the "turn
 * this alert off" links in alert emails. Nobody reads or changes another person's rules. A team rule
 * has no owner (user_id NULL): everyone sees it, admins change it, and each person can stop getting
 * them without touching anyone else. Changes go in the audit log. */

import { record } from "../audit.js";
import { sha256Hex } from "../crypto.js";
import { catalog, describeRule, MAX_RULES, validRule } from "./catalog.js";
import { deliveryOf, GETS_RULE, publicDelivery } from "./delivery.js";
import { can } from "../roles.js";
import { capsOf, emailsToday } from "./send.js";

const HISTORY_LIMIT = 25;
const DAY_MS = 24 * 3600 * 1000;

const publicRule = (rule, firingOn) => ({
  id: rule.id, team: rule.user_id === null, buoy_id: rule.buoy_id, kind: rule.kind, metric: rule.metric, op: rule.op, value: rule.value,
  remind_hours: rule.remind_hours, enabled: Boolean(rule.enabled), description: describeRule(rule),
  firing: firingOn.length > 0, firing_on: firingOn,
});

export async function alertsEnabled(db, userId) {
  const row = await db.prepare("SELECT enabled FROM alert_prefs WHERE user_id = ?").bind(userId).first();
  return Boolean(row?.enabled);
}

async function teamAlertsOn(db, userId) {
  const row = await db.prepare("SELECT team FROM alert_prefs WHERE user_id = ?").bind(userId).first();
  return row ? Boolean(row.team) : true;
}

/** What is firing: this person's rules, and the team's for anyone who gets them. */
async function firingNow(db, userId) {
  const { results } = await db
    .prepare("SELECT s.rule_id, s.buoy_id, d.name AS station, MIN(s.since) AS since FROM alert_state s JOIN alert_rules r ON r.id = s.rule_id " +
      "JOIN users u ON u.id = s.user_id LEFT JOIN alert_prefs p ON p.user_id = u.id " +
      "LEFT JOIN devices d ON d.id = s.device_id AND d.revoked_at IS NULL " +
      `WHERE s.firing = 1 AND (r.user_id = ? OR (r.user_id IS NULL AND ${GETS_RULE})) AND (s.device_id = '' OR d.id IS NOT NULL) ` +
      "GROUP BY s.rule_id, s.buoy_id, s.device_id ORDER BY s.buoy_id, d.name")
    .bind(userId).all();
  return results;
}

/** Everything the Notifications tab shows for this person. */
export async function alertsView(env, user, now = Date.now()) {
  const db = env.DB;
  const { results: rules } = await db
    .prepare("SELECT * FROM alert_rules WHERE user_id = ? OR user_id IS NULL ORDER BY created_at")
    .bind(user.id).all();
  const firing = await firingNow(db, user.id);
  const { results: history } = await db
    .prepare("SELECT id, rule_id, buoy_id, at, kind, summary, status, reason FROM alert_history WHERE user_id = ? ORDER BY id DESC LIMIT ?")
    .bind(user.id, HISTORY_LIMIT).all();
  const caps = capsOf(env);
  const used = await emailsToday(db, user.id, now);
  const since = now - (now % DAY_MS);
  const capped = await db.prepare("SELECT COUNT(*) AS n FROM alert_history WHERE user_id = ? AND at >= ? AND status = 'rate_limited'")
    .bind(user.id, since).first();
  return {
    enabled: await alertsEnabled(db, user.id),
    team_enabled: await teamAlertsOn(db, user.id),
    email: user.email,
    delivery: publicDelivery(await deliveryOf(db, user.id), now),
    rules: rules.map((rule) => publicRule(rule, firing.filter((s) => s.rule_id === rule.id)
      .map(({ buoy_id, station, since }) => (station === null ? { buoy_id, since } : { station, since })))),
    history,
    caps: { person: caps.person, total: caps.total, sentToday: used.mine, cappedToday: Number(capped.n) },
    ...catalog(),
  };
}

export async function setAlertsEnabled(db, actor, enabled) {
  const on = enabled ? 1 : 0;
  await db.prepare("INSERT INTO alert_prefs (user_id, enabled, updated_at) VALUES (?, ?, ?) " +
    "ON CONFLICT (user_id) DO UPDATE SET enabled = excluded.enabled, updated_at = excluded.updated_at")
    .bind(actor.id, on, Date.now()).run();
  await record(db, { actor, action: "alert.switch", target: actor.label, after: { enabled: Boolean(on) } });
  return { enabled: Boolean(on) };
}

const stopTeam = (db, userId) => db.prepare("DELETE FROM alert_state WHERE user_id = ? AND rule_id IN (SELECT id FROM alert_rules WHERE user_id IS NULL)").bind(userId);

/** Whether this one person gets the team's alerts. Turning them off forgets where each stood for
 * them, so one still in breach emails them when they turn it back on. */
export async function setTeamAlerts(db, actor, enabled) {
  const on = enabled ? 1 : 0;
  await db.batch([
    db.prepare("INSERT INTO alert_prefs (user_id, enabled, team, updated_at) VALUES (?, 0, ?, ?) " +
      "ON CONFLICT (user_id) DO UPDATE SET team = excluded.team, updated_at = excluded.updated_at").bind(actor.id, on, Date.now()),
    ...(on ? [] : [stopTeam(db, actor.id)]),
  ]);
  await record(db, { actor, action: "alert.team.switch", target: actor.label, after: { enabled: Boolean(on) } });
  return { enabled: Boolean(on) };
}

const NOT_ADMIN = { error: "Only an admin can change the team's alerts.", status: 403 };
/** Audited apart, so Activity says when the whole team is affected. */
const actionOf = (ownerId, what) => (ownerId === null ? `alert.team.${what}` : `alert.rule.${what}`);

const ruleFields = (r) => ({
  buoy_id: r.buoy_id, kind: r.kind, metric: r.metric, op: r.op, value: r.value, remind_hours: r.remind_hours, enabled: Boolean(r.enabled),
});

export async function createRule(db, actor, body) {
  const rule = validRule(body);
  if (rule.error) return rule;
  const owner = body.team === true ? null : actor.id;
  if (owner === null && !can(actor, "alerts.team")) return NOT_ADMIN;
  const { n } = await db.prepare("SELECT COUNT(*) AS n FROM alert_rules WHERE user_id IS ?").bind(owner).first();
  if (n >= MAX_RULES) return { error: `${owner === null ? "The team" : "You"} can have up to ${MAX_RULES} alert rules.` };
  const id = crypto.randomUUID();
  const now = Date.now();
  await db.prepare("INSERT INTO alert_rules (id, user_id, buoy_id, kind, metric, op, value, remind_hours, enabled, created_at, updated_at) " +
    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(id, owner, rule.buoy_id, rule.kind, rule.metric, rule.op, rule.value, rule.remind_hours, rule.enabled, now, now).run();
  await record(db, { actor, action: actionOf(owner, "create"), target: describeRule(rule), after: ruleFields(rule) });
  return { id };
}

/** The rule, if this person may change it: their own, or for an admin a team one. */
async function editableRule(db, actor, id) {
  const rule = await db.prepare("SELECT * FROM alert_rules WHERE id = ? AND (user_id = ? OR user_id IS NULL)").bind(id, actor.id).first();
  if (!rule) return { error: "No such alert rule.", status: 404 };
  return rule.user_id === null && !can(actor, "alerts.team") ? NOT_ADMIN : { rule };
}

/** An edit replaces the rule and clears where it stood, so a rule edited while in breach fires
 * again on the next reading under its new terms. */
export async function updateRule(db, actor, id, body) {
  const { rule: before, ...refused } = await editableRule(db, actor, id);
  if (!before) return refused;
  const rule = validRule({ ...ruleFields(before), ...body });
  if (rule.error) return rule;
  await db.batch([
    db.prepare("UPDATE alert_rules SET buoy_id = ?, kind = ?, metric = ?, op = ?, value = ?, remind_hours = ?, enabled = ?, updated_at = ? " +
      "WHERE id = ?")
      .bind(rule.buoy_id, rule.kind, rule.metric, rule.op, rule.value, rule.remind_hours, rule.enabled, Date.now(), id),
    db.prepare("DELETE FROM alert_state WHERE rule_id = ?").bind(id),
  ]);
  await record(db, { actor, action: actionOf(before.user_id, "edit"), target: describeRule(rule), before: ruleFields(before), after: ruleFields(rule) });
  return {};
}

export async function deleteRule(db, actor, id) {
  const { rule: before, ...refused } = await editableRule(db, actor, id);
  if (!before) return refused;
  await db.prepare("DELETE FROM alert_rules WHERE id = ?").bind(id).run();
  await record(db, { actor, action: actionOf(before.user_id, "delete"), target: describeRule(before), before: ruleFields(before) });
  return {};
}

const ALL_ALERTS = "All your email alerts";
const TEAM_ALERTS = "Team alerts";

async function liveOffLink(db, token, now) {
  if (!/^[\w-]{20,64}$/.test(token)) return null;
  const link = await db.prepare("SELECT * FROM alert_off_links WHERE token_hash = ? AND expires_at > ? AND used_at IS NULL")
    .bind(await sha256Hex(token), now).first();
  if (!link) return null;
  if (link.rule_id === null) return { link, rule: null, description: ALL_ALERTS };
  const rule = await db.prepare("SELECT * FROM alert_rules WHERE id = ? AND (user_id = ? OR user_id IS NULL)").bind(link.rule_id, link.user_id).first();
  return rule ? { link, rule, description: rule.user_id === null ? TEAM_ALERTS : describeRule(rule) } : null;
}

const GONE = { error: "This link has expired or was already used.", status: 410 };

/** What an off link would turn off, for the page that asks first. Changes nothing. */
export async function offLinkInfo(db, token, now = Date.now()) {
  const found = await liveOffLink(db, token, now);
  if (!found) return GONE;
  return { description: found.description, buoy_id: found.rule?.buoy_id ?? null, team: found.rule?.user_id === null };
}

/** Turn off the one rule the link names; for a team rule, team alerts to this person only; for a
 * batched email's List-Unsubscribe link, all of that person's alert emails. Works once, with no sign-in: the token is the proof. */
export async function useOffLink(db, token, now = Date.now()) {
  const found = await liveOffLink(db, token, now);
  if (!found) return GONE;
  const claimed = await db.prepare("UPDATE alert_off_links SET used_at = ? WHERE token_hash = ? AND used_at IS NULL")
    .bind(now, found.link.token_hash).run();
  if (!claimed.meta?.changes) return GONE;
  const actor = { id: found.link.user_id, label: "alert email link" };
  if (found.rule?.user_id === null) {
    await setTeamAlerts(db, actor, false);
  } else if (found.rule) {
    await db.prepare("UPDATE alert_rules SET enabled = 0, updated_at = ? WHERE id = ?").bind(now, found.rule.id).run();
    await record(db, { actor, action: "alert.rule.off", target: found.description, after: { enabled: false } });
  } else {
    await db.batch([
      db.prepare("INSERT INTO alert_prefs (user_id, enabled, team, updated_at) VALUES (?, 0, 0, ?) " +
        "ON CONFLICT (user_id) DO UPDATE SET enabled = 0, team = 0, updated_at = excluded.updated_at").bind(found.link.user_id, now),
      stopTeam(db, found.link.user_id),
    ]);
    await record(db, { actor, action: "alert.switch", target: "alert email link", after: { enabled: false } });
  }
  return { description: found.description };
}

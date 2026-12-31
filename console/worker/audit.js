/* The audit log: every change, who made it, before and after. Everyone signed in can read it,
 * except who has two-factor sign-in on (`recent`). */

import { can } from "./roles.js";

/** The audit insert as a prepared statement, for a caller that must commit it in one batch with
 * the change it describes. @param {D1Database} db */
export function recordStatement(db, { actor, action, target = "", before = null, after = null }) {
  return db
    .prepare(
      "INSERT INTO audit_log (at, actor_id, actor_label, action, target, before_json, after_json) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(Date.now(), actor?.id ?? null, actor?.label ?? actor?.email ?? "system", action, String(target),
      before === null ? null : JSON.stringify(before), after === null ? null : JSON.stringify(after));
}

/** `record`, unless the same action on the same target is already logged since `since`. The check is
 * part of the insert, so of several requests at once only one gets true. */
export async function recordOnce(db, { actor, action, target }, since) {
  const { meta } = await db
    .prepare("INSERT INTO audit_log (at, actor_id, actor_label, action, target) SELECT ?, ?, ?, ?, ? " +
      "WHERE NOT EXISTS (SELECT 1 FROM audit_log WHERE action = ? AND target = ? AND at > ?)")
    .bind(Date.now(), actor.id ?? null, actor.label, action, target, action, target, since)
    .run();
  return meta.changes === 1;
}

/** @param {D1Database} db */
export async function record(db, entry) {
  await recordStatement(db, entry).run();
}

// Who has two-factor on, or nearly got guessed: to anyone but an admin it would point out the easier
// accounts, so others see only their own.
const TWO_FACTOR = "(audit_log.action LIKE 'user.two\\_factor%' ESCAPE '\\' OR audit_log.action IN ('user.recovery_code', 'user.code_limit'))";

/** The newest entries `viewer` may see. */
export async function recent(db, viewer, limit = 200) {
  const { results } = await db
    // The person's current name beside the label the row keeps, so Activity reads as Team does (audit 1, DV2).
    // The role too, so the Activity page can leave guests out of its Person filter.
    .prepare("SELECT audit_log.*, NULLIF(users.name, '') AS actor_name, users.role AS actor_role FROM audit_log " +
      "LEFT JOIN users ON users.id = audit_log.actor_id " +
      `WHERE ? OR audit_log.actor_id = ? OR NOT ${TWO_FACTOR} ` +
      "ORDER BY audit_log.id DESC LIMIT ?")
    .bind(can(viewer, "users.two_factor") ? 1 : 0, viewer.id, limit)
    .all();
  return results;
}

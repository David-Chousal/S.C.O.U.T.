/* The audit log: every change, who made it, before and after. Everyone signed in can read it. */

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

/** @param {D1Database} db */
export async function record(db, entry) {
  await recordStatement(db, entry).run();
}

export async function recent(db, limit = 200) {
  const { results } = await db
    // The person's current name beside the label the row keeps, so Activity reads as Team does (audit 1, DV2).
    // The role too, so the Activity page can leave guests out of its Person filter.
    .prepare("SELECT audit_log.*, NULLIF(users.name, '') AS actor_name, users.role AS actor_role FROM audit_log " +
      "LEFT JOIN users ON users.id = audit_log.actor_id ORDER BY audit_log.id DESC LIMIT ?")
    .bind(limit)
    .all();
  return results;
}

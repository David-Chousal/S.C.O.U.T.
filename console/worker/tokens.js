/* Personal API tokens (Phase B, SCO-240). A member makes one on the Developer page for a script
 * or a notebook; it is shown once, stored hashed, expires after
 * 7–365 days or never (days 0, expires_at NULL), and can be revoked, or replaced by one with the
 * same name and scopes. A token
 * acts as its owner with that owner's role at the time of use, limited further by its scopes. */

import { record } from "./audit.js";
import { randomToken, sha256Hex } from "./crypto.js";
import { can } from "./roles.js";

export const SCOPES = ["read:telemetry", "write:settings", "write:firmware"];
/** What a scope's owner must be allowed to do (roles.js); reading needs nothing more than an account. */
const SCOPE_NEEDS = { "write:settings": "settings.write", "write:firmware": "firmware.write" };
/** 0 means the token never expires. */
export const EXPIRY_DAYS = [7, 30, 90, 365, 0];
const DAY_MS = 24 * 3600 * 1000;

/** The scopes this person's role can use, so a token never promises what it cannot do. */
export const scopesFor = (user) => SCOPES.filter((scope) => !SCOPE_NEEDS[scope] || can(user, SCOPE_NEEDS[scope]));

const insertToken = (db, { id, userId, name, hash, scopes, now, expiresAt }) => db
  .prepare("INSERT INTO api_tokens (id, user_id, name, token_hash, scopes, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
  .bind(id, userId, name, hash, scopes, now, expiresAt);

export async function createToken(db, actor, { name, scopes, days }) {
  const cleanName = String(name || "").trim().slice(0, 60);
  const wanted = Array.isArray(scopes) ? [...new Set(scopes)] : [];
  if (!cleanName) return { error: "Name the token after what will use it." };
  if (wanted.length === 0 || !wanted.every((scope) => SCOPES.includes(scope))) return { error: "Pick at least one scope." };
  if (!wanted.every((scope) => scopesFor(actor).includes(scope))) return { error: "Your role cannot use one of those scopes." };
  if (!EXPIRY_DAYS.includes(Number(days))) return { error: "Expiry is 7, 30, 90 or 365 days, or never (0)." };
  const token = `sct_${randomToken(24)}`;
  const id = crypto.randomUUID();
  const now = Date.now();
  await insertToken(db, { id, userId: actor.id, name: cleanName, hash: await sha256Hex(token), scopes: wanted.join(" "), now,
    expiresAt: Number(days) === 0 ? null : now + Number(days) * DAY_MS }).run();
  await record(db, { actor, action: "token.create", target: cleanName, after: { scopes: wanted.join(" "), days: Number(days) } });
  return { token, id };
}

export async function listTokens(db, userId) {
  const { results } = await db
    .prepare("SELECT id, name, scopes, created_at, expires_at, last_used_at, revoked_at FROM api_tokens " +
      "WHERE user_id = ? ORDER BY created_at DESC")
    .bind(userId)
    .all();
  return results;
}

export async function revokeToken(db, actor, id) {
  const token = await db.prepare("SELECT * FROM api_tokens WHERE id = ? AND user_id = ? AND revoked_at IS NULL")
    .bind(id, actor.id).first();
  if (!token) return { error: "That token is not one of yours, or is already revoked." };
  await db.prepare("UPDATE api_tokens SET revoked_at = ? WHERE id = ?").bind(Date.now(), id).run();
  await record(db, { actor, action: "token.revoke", target: token.name });
  return {};
}

/** A new secret with the old token's name, scopes and lifetime, and the old one revoked, both or
 * neither. An expired token can be replaced too; a revoked one cannot. */
export async function replaceToken(db, actor, id) {
  const old = await db.prepare("SELECT * FROM api_tokens WHERE id = ? AND user_id = ? AND revoked_at IS NULL")
    .bind(id, actor.id).first();
  if (!old) return { error: "That token is not one of yours, or is already revoked." };
  if (!old.scopes.split(" ").every((scope) => scopesFor(actor).includes(scope))) {
    return { error: "Your role can no longer use all of this token's scopes. Make a new token instead." };
  }
  const token = `sct_${randomToken(24)}`;
  const newId = crypto.randomUUID();
  const now = Date.now();
  await db.batch([
    db.prepare("UPDATE api_tokens SET revoked_at = ? WHERE id = ?").bind(now, id),
    insertToken(db, { id: newId, userId: actor.id, name: old.name, hash: await sha256Hex(token), scopes: old.scopes, now,
      expiresAt: old.expires_at === null ? null : now + (old.expires_at - old.created_at) }),
  ]);
  await record(db, { actor, action: "token.replace", target: old.name });
  return { token, id: newId, name: old.name };
}

/** The token and owner behind "Authorization: Bearer sct_…", or null. */
export async function authenticateToken(db, request, now = Date.now()) {
  const match = /^Bearer (sct_[\w-]{20,80})$/.exec(request.headers.get("Authorization") || "");
  if (!match) return null;
  const row = await db
    .prepare("SELECT t.id, t.name, t.scopes, t.expires_at, t.revoked_at, u.id AS user_id, u.email, u.name AS user_name, u.role, u.disabled " +
      "FROM api_tokens t JOIN users u ON u.id = t.user_id WHERE t.token_hash = ?")
    .bind(await sha256Hex(match[1]))
    .first();
  if (!row || row.revoked_at || (row.expires_at !== null && row.expires_at <= now) || row.disabled) return null;
  await db.prepare("UPDATE api_tokens SET last_used_at = ? WHERE id = ?").bind(now, row.id).run();
  return {
    scopes: row.scopes.split(" "),
    token: { name: row.name, scopes: row.scopes.split(" "), expires_at: row.expires_at },
    user: { id: row.user_id, email: row.email, name: row.user_name, role: row.role, label: `${row.email} (token ${row.name})` },
  };
}

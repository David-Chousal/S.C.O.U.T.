/* Settings → Account (SCO-341, SCO-342): a person's own name, password, sign-in methods, sessions
 * and data. Every query is scoped to the signed-in person.
 *
 * Changing how an account is opened (its password, a connected GitHub or Google, two-factor) needs a
 * recent proof of identity: a sign-in, or the current password (and a code, with two-factor on), in the
 * last 10 minutes. So a browser left
 * open is not enough to take the account over. Each such change is audited and emailed to its
 * owner (security-mail.js). The last way to sign in can never be removed. */

import { record } from "./audit.js";
import { hashPassword, passwordProblem } from "./crypto.js";
import { configured, PROVIDERS } from "./oauth.js";
import { sendSecurityNotice } from "./security-mail.js";
import { passwordSignIn } from "./sessions.js";
import { twoFactorAvailable } from "./totp.js";
import { checkCode } from "./two-factor.js";
import { PROVIDER_COLUMN } from "./users.js";

export const CONFIRM_TTL_MS = 10 * 60 * 1000;
const MAX_NAME = 80;
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/;
// Enough of the SHA-256 to name one of a person's sessions; the hash itself opens nothing.
const SESSION_ID = "substr(token_hash, 1, 16)";

export const isConfirmed = (session, now) => session.confirmedAt !== null && now - session.confirmedAt < CONFIRM_TTL_MS;

export const NOT_CONFIRMED = {
  error: "Confirm it's you first: enter your current password, or sign out and in again if you don't have one.", status: 403,
};
export const GUEST = { error: "Guests who signed themselves in can't change this. Ask an admin for an invite.", status: 403 };

/** Everything the Account tab shows. */
export async function accountView(env, session, now = Date.now()) {
  const { user } = session;
  const { created_at: createdAt } = await env.DB.prepare("SELECT created_at FROM users WHERE id = ?").bind(user.id).first();
  return {
    account: { name: user.name, email: user.email, role: user.role, created_at: createdAt, self_signup: user.selfSignup },
    methods: {
      password: user.hasPassword,
      github: { connected: user.github, available: configured("github", env) },
      google: { connected: user.google, available: configured("google", env) },
    },
    two_factor: await twoFactorView(env, user.id),
    confirmed: isConfirmed(session, now),
    sessions: await listSessions(env.DB, session, now),
  };
}

async function twoFactorView(env, userId) {
  const row = await env.DB.prepare("SELECT enabled_at, (SELECT COUNT(*) FROM two_factor_codes c WHERE c.user_id = t.user_id AND c.used_at IS NULL) AS codes_left " +
    "FROM two_factor t WHERE t.user_id = ? AND t.enabled_at IS NOT NULL").bind(userId).first();
  return { on: Boolean(row), available: twoFactorAvailable(env), enabled_at: row?.enabled_at ?? null, codes_left: row?.codes_left ?? 0 };
}

async function listSessions(db, session, now) {
  const { results } = await db.prepare(
    `SELECT ${SESSION_ID} AS id, device, created_at, COALESCE(last_seen_at, created_at) AS last_seen_at, token_hash = ? AS current ` +
    "FROM sessions WHERE user_id = ? AND expires_at > ? ORDER BY current DESC, last_seen_at DESC")
    .bind(session.sessionHash, session.user.id, now).all();
  return results.map((row) => ({ ...row, current: Boolean(row.current) }));
}

export async function endSession(db, session, id) {
  const { meta } = await db.prepare(`DELETE FROM sessions WHERE user_id = ? AND ${SESSION_ID} = ? AND token_hash != ?`)
    .bind(session.user.id, id, session.sessionHash).run();
  return meta.changes === 1 ? {} : { error: "That device is already signed out.", status: 404 };
}

export async function endOtherSessions(db, session) {
  const [{ meta }] = await db.batch([
    db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").bind(session.user.id, session.sessionHash),
    db.prepare("DELETE FROM sign_in_challenges WHERE user_id = ?").bind(session.user.id),
  ]);
  return { ended: meta.changes };
}

export async function renameSelf(db, session, actor, name) {
  if (session.user.selfSignup) return GUEST;
  const typed = typeof name === "string" ? name.trim() : "";
  if (!typed) return { error: "Enter your name." };
  if (typed.length > MAX_NAME) return { error: `Use at most ${MAX_NAME} characters.` };
  if (CONTROL_CHARACTERS.test(typed)) return { error: "Use letters, numbers and ordinary punctuation." };
  if (typed === session.user.name) return { name: typed };
  await db.prepare("UPDATE users SET name = ? WHERE id = ?").bind(typed, session.user.id).run();
  await record(db, { actor, action: "user.rename", target: session.user.email, before: { name: session.user.name }, after: { name: typed } });
  return { name: typed };
}

/** Prove it is still you with the current password, and a code when two-factor is on: as much as
 * signing in takes. Same limits and same checks as signing in.
 * Its own request, so no request ever runs more than one PBKDF2 (crypto.js: the CPU limit). */
export async function confirmIdentity(env, session, password, code, ip, now = Date.now()) {
  const db = env.DB;
  if (!session.user.hasPassword) return NOT_CONFIRMED;
  if (typeof password !== "string" || !password) return { error: "Enter your current password." };
  const result = await passwordSignIn(db, session.user.email, password, ip, now);
  if (!result.user) {
    const wrong = result.error.startsWith("Wrong");
    return { error: wrong ? "That's not your current password." : "Too many attempts. Wait 15 minutes and try again.", status: wrong ? 400 : 429 };
  }
  if (session.user.twoFactor) {
    const checked = await checkCode(env, session.user, code, now);
    if (checked.error) return checked;
  }
  await db.prepare("UPDATE sessions SET confirmed_at = ? WHERE token_hash = ?").bind(now, session.sessionHash).run();
  return {};
}

/** Set or change the password. Every other device is signed out, and open reset links stop working. */
export async function changePassword(env, session, actor, password, now = Date.now()) {
  if (session.user.selfSignup) return GUEST;
  if (!isConfirmed(session, now)) return NOT_CONFIRMED;
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  const db = env.DB;
  const passwordHash = await hashPassword(password);
  await db.batch([
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(passwordHash, session.user.id),
    db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").bind(session.user.id, session.sessionHash),
    db.prepare("DELETE FROM password_resets WHERE user_id = ? AND used_at IS NULL").bind(session.user.id),
    db.prepare("DELETE FROM sign_in_challenges WHERE user_id = ?").bind(session.user.id),
  ]);
  await record(db, { actor, action: session.user.hasPassword ? "user.password_change" : "user.password_set", target: session.user.email });
  await sendSecurityNotice(env, actor, session.user.hasPassword ? "Your password was changed" : "A password was added to your account", now);
  return {};
}

/** Whether this session may start (and finish) connecting `provider`. */
export function connectProblem(env, session, provider, now = Date.now()) {
  if (!configured(provider, env)) return { error: "That sign-in option is not set up.", status: 400 };
  if (session.user.selfSignup) return GUEST;
  if (session.user[provider]) return { error: `${PROVIDERS[provider].label} is already connected.`, status: 409 };
  return isConfirmed(session, now) ? null : NOT_CONFIRMED;
}

/** Attach the account a provider just proved to the signed-in person. */
export async function connectProvider(env, session, actor, identity, now = Date.now()) {
  const { label } = PROVIDERS[identity.provider];
  const column = PROVIDER_COLUMN[identity.provider];
  const db = env.DB;
  const owner = await db.prepare(`SELECT id FROM users WHERE ${column} = ?`).bind(identity.subject).first();
  if (owner) return { error: `That ${label} account already belongs to ${owner.id === session.user.id ? "you" : "another console account"}.` };
  const { meta } = await db.prepare(`UPDATE users SET ${column} = ? WHERE id = ? AND ${column} IS NULL`)
    .bind(identity.subject, session.user.id).run();
  if (meta.changes !== 1) return { error: `${label} is already connected.` };
  await record(db, { actor, action: "user.link", target: identity.provider });
  await sendSecurityNotice(env, actor, `${label} was connected to your account`, now);
  return { message: `${label} is connected. You can sign in with it now.` };
}

/** Remove a provider, unless it is the only way in. The check is part of the write, so two requests
 * at once cannot remove both. */
export async function disconnectProvider(env, session, actor, provider, now = Date.now()) {
  if (session.user.selfSignup) return GUEST;
  if (!isConfirmed(session, now)) return NOT_CONFIRMED;
  const other = provider === "github" ? "google" : "github";
  const { label } = PROVIDERS[provider];
  const column = PROVIDER_COLUMN[provider];
  const anotherWay = ["password_hash IS NOT NULL", ...(configured(other, env) ? [`${PROVIDER_COLUMN[other]} IS NOT NULL`] : [])].join(" OR ");
  const { meta } = await env.DB.prepare(`UPDATE users SET ${column} = NULL WHERE id = ? AND ${column} IS NOT NULL AND (${anotherWay})`)
    .bind(session.user.id).run();
  if (meta.changes !== 1) {
    return session.user[provider]
      ? { error: `${label} is your only way to sign in. Set a password first.`, status: 409 }
      : { error: `${label} is not connected.`, status: 409 };
  }
  await env.DB.prepare("DELETE FROM sign_in_challenges WHERE user_id = ?").bind(session.user.id).run();
  await record(env.DB, { actor, action: "user.unlink", target: provider });
  await sendSecurityNotice(env, actor, `${label} was disconnected from your account`, now);
  return {};
}

/** A copy of what the console keeps about this person. No hashes, tokens or provider IDs. */
export async function exportAccount(env, session, now = Date.now()) {
  const mine = async (sql) => (await env.DB.prepare(sql).bind(session.user.id).all()).results;
  const { account, methods, sessions, two_factor: twoFactor } = await accountView(env, session, now);
  return {
    exported_at: new Date(now).toISOString(),
    account,
    sign_in_methods: { password: methods.password, github: methods.github.connected, google: methods.google.connected, two_factor: twoFactor.on },
    sessions: sessions.map(({ device, created_at, last_seen_at }) => ({ device, created_at, last_seen_at })),
    alert_settings: await mine("SELECT enabled, paused_until, quiet_start, quiet_end, quiet_zone, weekly_summary FROM alert_prefs WHERE user_id = ?"),
    alerts: await mine("SELECT buoy_id, kind, metric, op, value, remind_hours, enabled, created_at FROM alert_rules WHERE user_id = ?"),
    alert_history: await mine("SELECT at, kind, summary, status, reason FROM alert_history WHERE user_id = ? ORDER BY at DESC"),
    api_tokens: await mine("SELECT name, scopes, created_at, expires_at, last_used_at, revoked_at FROM api_tokens WHERE user_id = ?"),
    activity: await mine("SELECT at, action, target, before_json, after_json FROM audit_log WHERE actor_id = ? ORDER BY id DESC LIMIT 5000"),
  };
}

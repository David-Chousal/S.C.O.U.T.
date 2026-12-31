/* Two-factor sign-in (ADR-0012, amended 2026-12-30): checking a code, and the step between a
 * first proof (password, GitHub, Google or a reset link) and a session.
 *
 * Every way in goes through beginSignIn, so none of them skips the code. Turning it on and off is
 * in two-factor-settings.js.
 *
 * Six digits can be guessed, so wrong ones are limited per account, not per browser: five in 15
 * minutes, counted before the check so a parallel burst cannot slip past. Reaching the limit
 * emails the owner, since whoever is guessing already has the first proof. A recovery code is 80
 * random bits, so it needs no such limit and still works while the digits are blocked. */

import { record, recordOnce } from "./audit.js";
import { randomToken, sha256Hex } from "./crypto.js";
import { overLimit } from "./guests.js";
import { CODE_COOKIE, readCookie, SESSION_COOKIE, setCookie } from "./http.js";
import { sendSecurityNotice } from "./security-mail.js";
import { createSession, destroySession, SESSION_TTL_MS } from "./sessions.js";
import { matchingStep, openSecret } from "./totp.js";

export const CHALLENGE_TTL_MS = 10 * 60 * 1000;
const MAX_CHALLENGE_TRIES = 10;
const MAX_WRONG_CODES = 5;
const ALERT_EVERY_MS = 15 * 60 * 1000;

const limitKey = (userId) => `code:${userId}`;
const TIMED_OUT = { error: "Your sign-in timed out. Start again.", status: 410 };
const TOO_MANY = { error: "Too many wrong codes. Wait 15 minutes, or use a recovery code.", status: 429 };

export async function isOn(db, userId) {
  return Boolean(await db.prepare("SELECT 1 AS yes FROM two_factor WHERE user_id = ? AND enabled_at IS NOT NULL").bind(userId).first());
}

/** After the first proof: a session, or for someone with two-factor on, a short-lived cookie that
 * only a code can turn into one. */
export async function beginSignIn(request, env, user, now = Date.now()) {
  if (!(await isOn(env.DB, user.id))) {
    const session = await openSession(request, env, user.id);
    // Turned on in between: turnOn has already ended the other sessions, so this one must not stay.
    if (!(await isOn(env.DB, user.id))) return { needsCode: false, cookie: session.cookie };
    await destroySession(env.DB, session.hash);
  }
  const token = randomToken();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sign_in_challenges WHERE expires_at <= ?").bind(now),
    env.DB.prepare("INSERT INTO sign_in_challenges (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
      .bind(await sha256Hex(token), user.id, now + CHALLENGE_TTL_MS),
  ]);
  return { needsCode: true, cookie: setCookie(CODE_COOKIE, token, CHALLENGE_TTL_MS / 1000) };
}

async function openSession(request, env, userId) {
  const { token, hash } = await createSession(env.DB, userId, request);
  return { hash, cookie: setCookie(SESSION_COOKIE, token, SESSION_TTL_MS / 1000) };
}

/** The second step: the code, from the browser that did the first.
 * @returns {Promise<{cookie?: string, error?: string, status?: number}>} */
export async function finishSignIn(request, env, code, now = Date.now()) {
  const db = env.DB;
  const token = readCookie(request, CODE_COOKIE);
  if (!token || token.length > 128) return TIMED_OUT;
  const hash = await sha256Hex(token);
  const { meta } = await db.prepare("UPDATE sign_in_challenges SET attempts = attempts + 1 WHERE token_hash = ? AND expires_at > ? AND attempts < ?")
    .bind(hash, now, MAX_CHALLENGE_TRIES).run();
  if (meta.changes !== 1) return TIMED_OUT;
  const user = await db.prepare("SELECT u.id, u.email, u.name, u.disabled FROM sign_in_challenges c JOIN users u ON u.id = c.user_id WHERE c.token_hash = ?")
    .bind(hash).first();
  if (!user || user.disabled) return TIMED_OUT;
  const checked = await checkCode(env, user, code, now);
  if (checked.error) return checked;
  // Opened before the challenge is spent: signing out everywhere at this moment then ends one or the
  // other. Spent once, so of two requests at the same time only one keeps its session.
  const session = await openSession(request, env, user.id);
  const spent = await db.prepare("DELETE FROM sign_in_challenges WHERE token_hash = ?").bind(hash).run();
  if (spent.meta.changes === 1) return { cookie: session.cookie };
  await destroySession(db, session.hash);
  return TIMED_OUT;
}

/** Check a typed authenticator or recovery code for someone with two-factor on, and spend it.
 * @returns {Promise<{error?: string, status?: number}>} */
export async function checkCode(env, user, typed, now = Date.now()) {
  const code = typeof typed === "string" ? typed.slice(0, 64).replace(/[\s-]/g, "").toUpperCase() : "";
  if (/^\d{6}$/.test(code)) return checkAppCode(env, user, code, now);
  if (/^[A-Z2-7]{16}$/.test(code)) return useRecoveryCode(env, user, code, now);
  return { error: "Enter the 6-digit code from your authenticator app, or a recovery code.", status: 400 };
}

async function checkAppCode(env, user, code, now) {
  const db = env.DB;
  if (await overLimit(db, limitKey(user.id), MAX_WRONG_CODES, now)) return TOO_MANY;
  const row = await db.prepare("SELECT secret FROM two_factor WHERE user_id = ? AND enabled_at IS NOT NULL").bind(user.id).first();
  if (!row) return TIMED_OUT;
  let secret;
  try {
    secret = await openSecret(env, user.id, row.secret);
  } catch {
    console.error("console: a two-factor secret could not be opened; check TWO_FACTOR_KEY");
    return { error: "Authenticator codes can't be checked right now. Use a recovery code, or ask an admin.", status: 503 };
  }
  const step = await matchingStep(secret, code, now);
  if (step === null) return wrongCode(env, user, now);
  const { meta } = await db.prepare("UPDATE two_factor SET last_step = ? WHERE user_id = ? AND last_step < ?").bind(step, user.id, step).run();
  if (meta.changes !== 1) return { error: "That code was already used. Wait for the next one.", status: 400 };
  await db.prepare("DELETE FROM login_failures WHERE key = ?").bind(limitKey(user.id)).run();
  return {};
}

async function wrongCode(env, user, now) {
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM login_failures WHERE key = ?").bind(limitKey(user.id)).first();
  // At or past the limit: in a parallel burst every guess is counted before any gets here.
  if (n >= MAX_WRONG_CODES && await recordOnce(env.DB, { actor: { label: "sign-in page" }, action: "user.code_limit", target: user.email }, now - ALERT_EVERY_MS)) {
    await sendSecurityNotice(env, { ...user, label: user.email }, "Too many wrong sign-in codes", now, "Someone got past the first step of signing in as you, then entered five wrong codes. They did not get in.");
  }
  return { error: "That code isn't right. Check your app and try again.", status: 400 };
}

async function useRecoveryCode(env, user, code, now) {
  const db = env.DB;
  const { meta } = await db.prepare("UPDATE two_factor_codes SET used_at = ? WHERE user_id = ? AND code_hash = ? AND used_at IS NULL " +
    "AND EXISTS (SELECT 1 FROM two_factor t WHERE t.user_id = two_factor_codes.user_id AND t.enabled_at IS NOT NULL)")
    .bind(now, user.id, await sha256Hex(code)).run();
  if (meta.changes !== 1) return { error: "That recovery code isn't right, or was already used.", status: 400 };
  const actor = { ...user, label: user.email };
  await record(db, { actor, action: "user.recovery_code", target: user.email });
  await sendSecurityNotice(env, actor, "A recovery code was used on your account", now, "Someone used one of your recovery codes instead of an authenticator code. Each one works once.");
  return {};
}

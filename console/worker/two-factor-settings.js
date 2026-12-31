/* Turning two-factor sign-in on and off (Settings → Account, and Team for an admin). Each change
 * needs the same recent proof of identity as any other sign-in change (account.js), is audited,
 * and is emailed to the account's owner. */

import { GUEST, isConfirmed, NOT_CONFIRMED } from "./account.js";
import { record } from "./audit.js";
import { sha256Hex } from "./crypto.js";
import { sendSecurityNotice } from "./security-mail.js";
import { destroyUserSessions } from "./sessions.js";
import { base32, matchingStep, newSecret, openSecret, otpauthUrl, sealSecret, twoFactorAvailable } from "./totp.js";

const RECOVERY_CODES = 10;
const RECOVERY_BYTES = 10;

const NOT_SET_UP = { error: "Two-factor sign-in isn't set up on this console yet.", status: 503 };
const ALREADY_ON = { error: "Two-factor sign-in is already on.", status: 409 };
const NOT_ON = { error: "Two-factor sign-in is not on.", status: 409 };

function refusal(session, now) {
  if (session.user.selfSignup) return GUEST;
  return isConfirmed(session, now) ? null : NOT_CONFIRMED;
}

/** A new secret for the person's app. Nothing changes at sign-in until turnOn proves the app has it. */
export async function startSetup(env, session, now = Date.now()) {
  const refused = refusal(session, now);
  if (refused) return refused;
  if (!twoFactorAvailable(env)) return NOT_SET_UP;
  const { id, email } = session.user;
  const secret = newSecret();
  const { meta } = await env.DB.prepare("INSERT INTO two_factor (user_id, secret, created_at) VALUES (?, ?, ?) " +
    "ON CONFLICT(user_id) DO UPDATE SET secret = excluded.secret, created_at = excluded.created_at, last_step = 0 WHERE enabled_at IS NULL")
    .bind(id, await sealSecret(env, id, secret), now).run();
  return meta.changes === 1 ? { secret: base32(secret), url: otpauthUrl(secret, email) } : ALREADY_ON;
}

/** Ten new codes, as shown to the person, and the statements that replace the old ones. */
async function recoveryCodes(db, userId) {
  const codes = Array.from({ length: RECOVERY_CODES }, () => base32(crypto.getRandomValues(new Uint8Array(RECOVERY_BYTES))));
  const hashes = await Promise.all(codes.map(sha256Hex));
  return {
    shown: codes.map((code) => code.match(/.{4}/g).join("-")),
    statements: [
      db.prepare("DELETE FROM two_factor_codes WHERE user_id = ?").bind(userId),
      ...hashes.map((hash) => db.prepare("INSERT INTO two_factor_codes (user_id, code_hash) VALUES (?, ?)").bind(userId, hash)),
    ],
  };
}

/** On, once a code proves the app is set up. Every other device is signed out, so each has to sign
 * in with a code. The recovery codes are in this reply and nowhere else. */
export async function turnOn(env, session, actor, typed, now = Date.now()) {
  const refused = refusal(session, now);
  if (refused) return refused;
  if (!twoFactorAvailable(env)) return NOT_SET_UP;
  const db = env.DB;
  const { id, email } = session.user;
  const row = await db.prepare("SELECT secret, enabled_at FROM two_factor WHERE user_id = ?").bind(id).first();
  if (!row) return { error: "Start again: there is no setup in progress." };
  if (row.enabled_at) return ALREADY_ON;
  const code = String(typed ?? "").slice(0, 64).replace(/\s/g, "");
  const step = /^\d{6}$/.test(code) ? await matchingStep(await openSecret(env, id, row.secret), code, now) : null;
  if (step === null) return { error: "That code isn't right. Check your app and try again." };
  // Claimed first, by one request only, and only with the secret the code was checked against.
  const { meta } = await db.prepare("UPDATE two_factor SET enabled_at = ?, last_step = ? WHERE user_id = ? AND secret = ? AND enabled_at IS NULL")
    .bind(now, step, id, row.secret).run();
  if (meta.changes !== 1) return { error: "Setup was changed somewhere else. Close this and start over.", status: 409 };
  const codes = await recoveryCodes(db, id);
  await db.batch([
    ...codes.statements,
    db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").bind(id, session.sessionHash),
  ]);
  await record(db, { actor, action: "user.two_factor_on", target: email });
  await sendSecurityNotice(env, actor, "Two-factor sign-in was turned on", now);
  return { codes: codes.shown };
}

const remove = (db, userId) => db.batch([
  db.prepare("DELETE FROM two_factor WHERE user_id = ? AND enabled_at IS NOT NULL").bind(userId),
  db.prepare("DELETE FROM sign_in_challenges WHERE user_id = ?").bind(userId),
]);

export async function turnOff(env, session, actor, now = Date.now()) {
  const refused = refusal(session, now);
  if (refused) return refused;
  const [{ meta }] = await remove(env.DB, session.user.id);
  if (meta.changes < 1) return NOT_ON;
  await record(env.DB, { actor, action: "user.two_factor_off", target: session.user.email });
  await sendSecurityNotice(env, actor, "Two-factor sign-in was turned off", now);
  return {};
}

export async function newRecoveryCodes(env, session, actor, now = Date.now()) {
  const refused = refusal(session, now);
  if (refused) return refused;
  if (!session.user.twoFactor) return NOT_ON;
  const codes = await recoveryCodes(env.DB, session.user.id);
  await env.DB.batch(codes.statements);
  await record(env.DB, { actor, action: "user.two_factor_codes", target: session.user.email });
  await sendSecurityNotice(env, actor, "New recovery codes were made for your account", now);
  return { codes: codes.shown };
}

/** An admin, for someone who lost their device and their recovery codes. The person is signed out
 * everywhere (the lost device may still be signed in) and signs in with their first proof alone. */
export async function turnOffFor(env, session, actor, userId, now = Date.now()) {
  if (userId === session.user.id) return { error: "Turn off your own two-factor sign-in in Settings, under Account.", status: 400 };
  if (!isConfirmed(session, now)) return NOT_CONFIRMED;
  const user = await env.DB.prepare("SELECT id, email, name FROM users WHERE id = ?").bind(userId).first();
  if (!user) return { error: "No such user.", status: 404 };
  const [{ meta }] = await remove(env.DB, user.id);
  if (meta.changes < 1) return NOT_ON;
  await destroyUserSessions(env.DB, user.id);
  await record(env.DB, { actor, action: "user.two_factor_reset", target: user.email });
  await sendSecurityNotice(env, { ...user, label: user.email }, "An admin turned off your two-factor sign-in", now);
  return {};
}

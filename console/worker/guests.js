/* "Sign in as guest" (ADR-0012, amended 2026-10-30 and 2026-12-10): a view-only guest account.
 *
 * Every guest proves the email (2026-12-10, David): a 6-digit code sent to it here, or a verified
 * Google or GitHub sign-in from the guest card (users.js). The guest still gets no real account:
 * the email must not belong to a team account, a network can start only a few guest sign-ins per
 * window, other people's emails are masked for these guests, and the account can never be promoted
 * (users.js). An invite for the same email takes it over. */

import { record } from "./audit.js";
import { constantTimeEqual, sha256Hex } from "./crypto.js";
import { cap, configured, deliver, maskEmail as maskAddress } from "./mail.js";
import { emailHtml } from "./mail-layout.js";
import { validEmail } from "./users.js";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_CODES_PER_EMAIL = 3;
export const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_TRIES = 5;
const DAY_MS = 24 * 3600 * 1000;
// Guest code emails a day (UTC), console-wide. With invites' 50 and alerts' 30 this keeps the console
// at Resend's free 100 a day; over it, the form points to Google or GitHub.
const DEFAULT_CODE_CAP = 20;
const EMAIL_IN_TEXT = /([^\s@"'<>(),;:]{1,64})@([^\s@"'<>(),;:]{1,190}\.[^\s@"'<>(),;:]{2,63})/g;

export function maskEmail(text) {
  return text.replace(EMAIL_IN_TEXT, (_, local, domain) => `${local[0]}•••@${domain}`);
}

/** A copy of an API reply with every email but the viewer's own masked. */
export function maskReply(value, ownEmail) {
  if (typeof value === "string") {
    return value.toLowerCase() === ownEmail.toLowerCase() ? value : maskEmail(value);
  }
  if (Array.isArray(value)) return value.map((item) => maskReply(item, ownEmail));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, maskReply(item, ownEmail)]));
  }
  return value;
}

/** Count one more try against `key` in the window; true once it goes over `max`. Also used by the
 * self-serve reset request (password-reset.js). */
export async function overLimit(db, key, max, now) {
  await db.batch([
    db.prepare("INSERT INTO login_failures (key, at) VALUES (?, ?)").bind(key, now),
    db.prepare("DELETE FROM login_failures WHERE at < ?").bind(now - WINDOW_MS),
  ]);
  const { n } = await db.prepare("SELECT COUNT(*) AS n FROM login_failures WHERE key = ? AND at > ?")
    .bind(key, now - WINDOW_MS).first();
  return n > max;
}

/** The network's guest limit, shared by code requests and Google/GitHub guest sign-ins. */
export function tooManyGuests(db, ip, now = Date.now()) {
  return overLimit(db, `guest:${ip}`, MAX_PER_IP, now);
}

const clean = (name, email) => ({ name: String(name).trim().slice(0, 80), email: String(email).trim().toLowerCase() });

/** Why this email cannot be a guest, or null. A team account signs in as itself instead. */
async function teamAccount(db, email) {
  const existing = await db.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
  return existing && (!existing.self_signup || existing.disabled) ? existing : null;
}

const codeHash = (email, code) => sha256Hex(`${email}:${code}`);

/** Six digits, uniform: no modulo bias. */
function newCode() {
  const buffer = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / 1_000_000) * 1_000_000;
  do crypto.getRandomValues(buffer); while (buffer[0] >= limit);
  return String(buffer[0] % 1_000_000).padStart(6, "0");
}

async function codesSentToday(db, now) {
  const since = now - (now % DAY_MS);
  const { n } = await db.prepare("SELECT COUNT(*) AS n FROM audit_log WHERE action = 'guest.code' AND at >= ? " +
    "AND COALESCE(json_extract(after_json, '$.status'), '') = 'sent'").bind(since).first();
  return Number(n);
}

function codeMessage(code) {
  const minutes = CODE_TTL_MS / 60000;
  return {
    subject: `${code} is your S.C.O.U.T. Console code`,
    text: [
      `Your code to look round the S.C.O.U.T. Console as a guest: ${code}`,
      "",
      `Type it on the sign-in page. It works once and expires in ${minutes} minutes.`,
      "If you didn't ask for it, ignore this email; nobody can sign in without the code.",
    ].join("\n"),
    html: emailHtml({
      title: "Your guest sign-in code",
      intro: ["Type this code on the sign-in page to look round the S.C.O.U.T. Console as a guest."],
      code,
      notes: [`It works once and expires in ${minutes} minutes.`,
        "If you didn't ask for it, ignore this email; nobody can sign in without the code."],
    }),
  };
}

/** Email a 6-digit code to the address a guest typed. The code goes only into the email: never into
 * a log line, the audit log or the reply.
 * @returns {Promise<{ok?: true, error?: string, status?: number}>} */
export async function requestGuestCode(env, name, email, ip, now = Date.now()) {
  const db = env.DB;
  const typed = clean(name, email);
  if (!typed.name) return { error: "Enter your name.", status: 400 };
  if (!validEmail(typed.email)) return { error: "Enter a valid email address.", status: 400 };
  if (await teamAccount(db, typed.email)) return { error: "This email already has an account. Sign in with it instead.", status: 409 };
  if (!configured(env)) return { error: "Email codes aren't set up on this console. Continue with Google or GitHub instead.", status: 503 };
  if (await tooManyGuests(db, ip, now)) return { error: "Too many guest sign-ins from here. Try again in 15 minutes.", status: 429 };
  if (await overLimit(db, `guest-code:${typed.email}`, MAX_CODES_PER_EMAIL, now)) {
    return { error: "We've already sent a few codes to this email. Check your inbox, or try again in 15 minutes.", status: 429 };
  }
  const target = maskAddress(typed.email);
  const actor = { label: "guest" };
  if (await codesSentToday(db, now) >= cap(env.GUEST_CODE_DAILY_CAP, DEFAULT_CODE_CAP)) {
    await record(db, { actor, action: "guest.code", target, after: { status: "rate_limited" } });
    return { error: "Guest codes are used up for today. Continue with Google or GitHub, or try again tomorrow.", status: 429 };
  }
  const code = newCode();
  await db.prepare("INSERT INTO guest_codes (email, code_hash, expires_at, attempts, created_at) VALUES (?, ?, ?, 0, ?) " +
    "ON CONFLICT(email) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0, created_at = excluded.created_at")
    .bind(typed.email, await codeHash(typed.email, code), now + CODE_TTL_MS, now).run();
  try {
    await deliver(env, { to: typed.email, ...codeMessage(code) });
  } catch (error) {
    await db.prepare("DELETE FROM guest_codes WHERE email = ?").bind(typed.email).run();
    await record(db, { actor, action: "guest.code", target, after: { status: "failed", code: error?.code || "error" } });
    return { error: "We couldn't send the code. Try again in a minute, or continue with Google or GitHub.", status: 502 };
  }
  await record(db, { actor, action: "guest.code", target, after: { status: "sent" } });
  return { ok: true };
}

/** Check a typed code; it is spent on success and after 5 wrong tries. */
async function checkCode(db, email, code, now) {
  const row = await db.prepare("SELECT * FROM guest_codes WHERE email = ?").bind(email).first();
  if (!row || row.expires_at <= now) return "That code has expired. Send a new one.";
  if (row.attempts >= MAX_TRIES) {
    await db.prepare("DELETE FROM guest_codes WHERE email = ?").bind(email).run();
    return "Too many wrong tries. Send a new code.";
  }
  const typed = String(code).replace(/\s/g, "");
  if (/^\d{6}$/.test(typed) && constantTimeEqual(await codeHash(email, typed), row.code_hash)) {
    await db.prepare("DELETE FROM guest_codes WHERE email = ?").bind(email).run();
    return null;
  }
  await db.prepare("UPDATE guest_codes SET attempts = attempts + 1 WHERE email = ?").bind(email).run();
  return row.attempts + 1 >= MAX_TRIES ? "That code isn't right, and it's now used up. Send a new code." : "That code isn't right. Check the email and try again.";
}

/** The guest account for a proven email: the existing one, or a new view-only one.
 * @param {{ column?: string, subject?: string }} [provider] a Google/GitHub link to store */
export async function guestFor(db, name, email, now = Date.now(), provider = {}) {
  const existing = await db.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
  if (existing) return existing;
  const id = crypto.randomUUID();
  const fallbackName = name || email.split("@")[0];
  await db.prepare(`INSERT INTO users (id, email, name, role, self_signup, created_at${provider.column ? `, ${provider.column}` : ""}) ` +
    `VALUES (?, ?, ?, 'guest', 1, ?${provider.column ? ", ?" : ""})`)
    .bind(id, email, fallbackName.slice(0, 80), now, ...(provider.column ? [provider.subject] : [])).run();
  const user = await db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
  await record(db, { actor: user, action: "user.guest_signup", target: email, after: { proof: provider.column ? provider.column : "email_code" } });
  return user;
}

/** Sign in as a guest with the code emailed to the address.
 * @returns {Promise<{user?: object, error?: string, status?: number}>} */
export async function guestSignIn(db, name, email, code, now = Date.now()) {
  const typed = clean(name, email);
  if (!typed.name) return { error: "Enter your name.", status: 400 };
  if (!validEmail(typed.email)) return { error: "Enter a valid email address.", status: 400 };
  if (!code) return { error: "Enter the code we emailed you.", status: 400 };
  if (await teamAccount(db, typed.email)) return { error: "This email already has an account. Sign in with it instead.", status: 409 };
  const problem = await checkCode(db, typed.email, code, now);
  if (problem) return { error: problem, status: 400 };
  return { user: await guestFor(db, typed.name, typed.email, now) };
}

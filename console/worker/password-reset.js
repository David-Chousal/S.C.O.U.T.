/* "Forgot your password?" on the sign-in page (2026-12-11): a person with a team account asks for
 * their own reset link by email, instead of asking an admin. It reuses the admin's reset link
 * (users.js: single-use, 24 hours, stored hashed, a newer link voids an older one) and the invite and
 * reset email (mail.js: same sender, same daily caps).
 *
 * The reply is the same whether or not the email has an account, so the form cannot be used to
 * list the team. Only refusals that say nothing about the account are shown: email not set up,
 * too many requests from this network or for this address, or the day's emails used up. Guests who
 * signed themselves up and removed accounts get no link; a guest has no password to reset. */

import { record } from "./audit.js";
import { overLimit } from "./guests.js";
import { configured, linkEmailsSpent, maskEmail, sendLinkEmail } from "./mail.js";
import { issueReset, validEmail } from "./users.js";

const MAX_PER_IP = 5;
const MAX_PER_EMAIL = 3;

/** The reply for every request that got as far as the account lookup. */
export const REQUEST_SENT =
  "If that email belongs to a team account, a reset link is on its way. It works once, for 24 hours.";

/**
 * @param {(kind: string, token: string) => string} linkFor the console URL for a link's token
 * @returns {Promise<{ ok?: true, error?: string, status?: number }>}
 */
export async function requestReset(env, email, ip, linkFor, now = Date.now()) {
  const db = env.DB;
  const typed = String(email).trim().toLowerCase();
  if (!validEmail(typed)) return { error: "Enter a valid email address.", status: 400 };
  if (!configured(env)) return { error: "Email isn't set up on this console. Ask an admin for a reset link.", status: 503 };
  if (await overLimit(db, `reset:${ip}`, MAX_PER_IP, now)) {
    return { error: "Too many reset requests from here. Try again in 15 minutes.", status: 429 };
  }
  if (await overLimit(db, `reset:${typed}`, MAX_PER_EMAIL, now)) {
    return { error: "We've already sent a few links for this email. Check your inbox, or try again in 15 minutes.", status: 429 };
  }
  if (await linkEmailsSpent(env, now)) {
    return { error: "Reset emails are used up for today. Ask an admin for a reset link, or try again tomorrow.", status: 429 };
  }
  const user = await db.prepare("SELECT * FROM users WHERE email = ?").bind(typed).first();
  if (!user || user.disabled || user.self_signup) {
    await record(db, { actor: { label: "sign-in page" }, action: "reset.request", target: maskEmail(typed), after: { status: "no_account" } });
    return { ok: true };
  }
  const issued = await issueReset(db, user, user.id);
  const actor = { id: user.id, email: user.email, name: user.name || "", label: user.email };
  await record(db, { actor, action: "user.reset_request", target: user.email });
  await sendLinkEmail(env, actor, { kind: "self_reset", to: user.email, link: linkFor("reset", issued.token), expiresAt: issued.expiresAt }, now);
  return { ok: true };
}

/* "Your password was changed": an email to the account's owner each time how they sign in changes,
 * so a change they did not make does not go unnoticed. Always on. It shares the invite and reset
 * emails' daily cap (mail.js) and its own smaller one per person. */

import { record } from "./audit.js";
import { emailHtml } from "./mail-layout.js";
import { configured, deliver, linkEmailsSpent, maskEmail } from "./mail.js";

const MAX_PER_PERSON = 5;
const DAY_MS = 24 * 3600 * 1000;

const when = (ms) => `${new Date(ms).toISOString().slice(0, 16).replace("T", " ")} UTC`;

const CHANGED = "The way you sign in to the S.C.O.U.T. Console changed.";

export function noticeMessage(env, what, now, about = CHANGED) {
  const signIn = new URL("/login/", env.APP_URL).toString();
  const notes = ["If this was you, there is nothing to do.",
    "If it wasn't, use \"Forgot your password?\" on the sign-in page to take the account back, and tell an admin."];
  return {
    subject: `${what}: S.C.O.U.T. Console`,
    text: [`${what}, on ${when(now)}.`, "", ...(about === CHANGED ? [] : [about, ""]), ...notes, "", `Sign-in page: ${signIn}`].join("\n"),
    html: emailHtml({ title: what, intro: [about],
      facts: [["When", when(now)]], action: { label: "Open the sign-in page", href: signIn }, notes }),
  };
}

async function overPersonalCap(db, userId, now) {
  const { n } = await db.prepare("SELECT COUNT(*) AS n FROM audit_log WHERE action = 'security.email' AND actor_id = ? AND at >= ?")
    .bind(userId, now - (now % DAY_MS)).first();
  return Number(n) >= MAX_PER_PERSON;
}

/** Never throws, and never blocks the change it reports. `about` says what happened when it was not a
 * change to how the person signs in. */
export async function sendSecurityNotice(env, actor, what, now = Date.now(), about = undefined) {
  if (!configured(env)) return { status: "not_configured" };
  let status = "sent";
  if (await overPersonalCap(env.DB, actor.id, now) || await linkEmailsSpent(env, now)) {
    status = "rate_limited";
  } else {
    try {
      await deliver(env, { to: actor.email, ...noticeMessage(env, what, now, about) });
    } catch (error) {
      status = "failed";
      console.error(`console: security.email not sent: ${typeof error?.code === "string" ? error.code.slice(0, 64) : "unknown"}`);
    }
  }
  await record(env.DB, { actor, action: "security.email", target: maskEmail(actor.email), after: { status } });
  return { status };
}

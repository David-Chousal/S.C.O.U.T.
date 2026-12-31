/* Two-factor sign-in (ADR-0012, amended 2026-12-30): setup, the code step on every way in, recovery
 * codes, turning it off, and an admin turning it off for someone. */

import { test } from "node:test";
import assert from "node:assert/strict";

import { dumpSql } from "../worker/backup.js";
import { b64url } from "../worker/crypto.js";
import { base32, matchingStep, newSecret, openSecret, sealSecret, STEP_MS, totp, twoFactorAvailable } from "../worker/totp.js";
import { userForIdentity } from "../worker/users.js";
import { Client, makeEnv, signedIn } from "./helpers.js";

const KEY = b64url(new Uint8Array(32).fill(7));
const PROVIDERS = { GITHUB_CLIENT_ID: "gh", GITHUB_CLIENT_SECRET: "s", GOOGLE_CLIENT_ID: "go", GOOGLE_CLIENT_SECRET: "s" };
const NEW_PASSWORD = "a brand new passphrase";

const consoleEnv = (extra = {}) => makeEnv({ TWO_FACTOR_KEY: KEY, ...extra });
const one = (env, sql, ...args) => env.DB.raw.prepare(sql).get(...args);
const run = (env, sql, ...args) => env.DB.raw.prepare(sql).run(...args);
const actions = (env) => env.DB.raw.prepare("SELECT action FROM audit_log ORDER BY id").all().map((r) => r.action);
const expireProof = (env) => run(env, "UPDATE sessions SET confirmed_at = 1");
/** Let the current code be used again, instead of waiting 30 seconds. */
const nextCode = (env) => run(env, "UPDATE two_factor SET last_step = 0");

function fromBase32(text) {
  const bits = [...text].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
  return new Uint8Array(bits.match(/.{8}/g).map((b) => Number.parseInt(b, 2)));
}

/** GitHub and Resend stand-ins; returns the emails sent. */
function stubFetch(t, { githubId = 4242, email = "someone@else.test" } = {}) {
  const emails = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const to = String(url);
    if (to.includes("resend")) {
      emails.push(JSON.parse(init.body));
      return Response.json({ id: "e" });
    }
    if (to.includes("access_token")) return Response.json({ access_token: "tok" });
    if (to.endsWith("/user/emails")) return Response.json([{ email, primary: true, verified: true }]);
    return Response.json({ id: githubId, login: "someone" });
  };
  t.after(() => { globalThis.fetch = real; });
  return emails;
}

/** Someone signed in with two-factor on. */
async function protectedUser(env, role = "member", email = undefined) {
  const { client, user } = await signedIn(env, role, email);
  const setup = await client.post("/api/account/two-factor/setup");
  const secret = fromBase32(setup.body.secret);
  const on = await client.post("/api/account/two-factor/on", { code: await totp(secret) });
  assert.equal(on.status, 200, on.body.error);
  nextCode(env);
  return { client, user, secret, codes: on.body.codes };
}

const wrongFor = async (secret) => {
  const now = Date.now();
  const valid = await Promise.all([-2, -1, 0, 1, 2].map((n) => totp(secret, now + n * STEP_MS)));
  return ["000000", "111111", "222222", "333333", "444444", "555555"].find((code) => !valid.includes(code));
};

test("codes match RFC 6238's test vectors, one step either way", async () => {
  const secret = new TextEncoder().encode("12345678901234567890");
  for (const [seconds, code] of [[59, "287082"], [1111111109, "081804"], [1234567890, "005924"], [20000000000, "353130"]]) {
    assert.equal(await totp(secret, seconds * 1000), code);
    const step = Math.floor(seconds / 30);
    for (const drift of [-1, 0, 1]) assert.equal(await matchingStep(secret, code, (seconds + drift * 30) * 1000), step);
    assert.equal(await matchingStep(secret, code, (seconds + 60) * 1000), null);
  }
  assert.equal(base32(new TextEncoder().encode("foobar")), "MZXW6YTBOI");
});

test("a stored secret opens only with the key and for its owner", async () => {
  const env = { TWO_FACTOR_KEY: KEY };
  const secret = newSecret();
  const sealed = await sealSecret(env, "ada", secret);
  assert.deepEqual(await openSecret(env, "ada", sealed), secret);
  await assert.rejects(openSecret(env, "eve", sealed));
  await assert.rejects(openSecret({ TWO_FACTOR_KEY: b64url(new Uint8Array(32)) }, "ada", sealed));
  for (const bad of [undefined, "", "short", "!!!"]) assert.equal(twoFactorAvailable({ TWO_FACTOR_KEY: bad }), false);
  // What `openssl rand -base64 32` prints: padded, with + and /.
  assert.equal(twoFactorAvailable({ TWO_FACTOR_KEY: `${btoa("\xfb\xff".repeat(16))}\n` }), true);
});

test("turning it on: the app must prove itself, codes are shown once, other devices sign out", async (t) => {
  const emails = stubFetch(t);
  const env = consoleEnv({ RESEND_API_KEY: "k" });
  const { client, user } = await signedIn(env, "member");
  const other = new Client(env);
  await other.signIn(user.email, user.password);

  const setup = await client.post("/api/account/two-factor/setup");
  assert.match(setup.body.secret, /^[A-Z2-7]{32}$/);
  assert.match(setup.body.url, /^otpauth:\/\/totp\/S\.C\.O\.U\.T\.%20Console:member%40scout\.test\?secret=/);
  assert.equal((await new Client(env).signIn(user.email, user.password)).body.needs_code, false, "not on until proven");

  const secret = fromBase32(setup.body.secret);
  assert.equal((await client.post("/api/account/two-factor/on", { code: await wrongFor(secret) })).status, 400);
  const on = await client.post("/api/account/two-factor/on", { code: await totp(secret) });
  assert.equal(on.status, 200);
  assert.equal(new Set(on.body.codes).size, 10);
  for (const code of on.body.codes) assert.match(code, /^([A-Z2-7]{4}-){3}[A-Z2-7]{4}$/);
  assert.equal((await client.get("/api/session")).status, 200);
  assert.equal((await other.get("/api/session")).status, 401);

  const { two_factor: view } = (await client.get("/api/account")).body;
  assert.equal(view.on, true);
  assert.equal(view.codes_left, 10);
  assert.ok(actions(env).includes("user.two_factor_on"));
  assert.match(emails.at(-1).subject, /Two-factor sign-in was turned on/);
  assert.equal((await client.post("/api/account/two-factor/setup")).status, 409, "a running secret is never replaced");

  const kept = JSON.stringify([await dumpSql(env.DB), emails, (await client.get("/api/account/export")).body]);
  for (const value of [setup.body.secret, ...on.body.codes, ...on.body.codes.map((c) => c.replaceAll("-", ""))]) assert.ok(!kept.includes(value));
});

test("a password alone no longer signs in; the code finishes it, once", async () => {
  const env = consoleEnv();
  const { user, secret } = await protectedUser(env);
  const browser = new Client(env);
  const first = await browser.signIn(user.email, user.password);
  assert.equal(first.body.needs_code, true);
  assert.equal(browser.cookies.has("__Host-scout_session"), false);
  assert.equal((await browser.get("/api/account")).status, 401);
  assert.equal((await browser.post("/api/login/code", { code: await wrongFor(secret) })).status, 400);
  const code = await totp(secret);
  assert.equal((await browser.post("/api/login/code", { code })).status, 200);
  assert.equal((await browser.get("/api/session")).body.user.email, user.email);
  assert.equal(browser.cookies.has("__Host-scout_code"), false);

  const replay = new Client(env);
  await replay.signIn(user.email, user.password);
  assert.match((await replay.post("/api/login/code", { code })).body.error, /already used/);
});

test("two requests with one code get one session", async () => {
  const env = consoleEnv();
  const { user, secret } = await protectedUser(env);
  const browser = new Client(env);
  await browser.signIn(user.email, user.password);
  const cookie = browser.cookies.get("__Host-scout_code");
  const twin = new Client(env);
  twin.cookies.set("__Host-scout_code", cookie);
  const code = await totp(secret);
  const both = await Promise.all([browser, twin].map((c) => c.post("/api/login/code", { code })));
  assert.equal(both.filter((r) => r.status === 200).length, 1);
});

test("a code is worth nothing without the first step, or after it expires", async () => {
  const env = consoleEnv();
  const { user, secret } = await protectedUser(env);
  assert.equal((await new Client(env).post("/api/login/code", { code: await totp(secret) })).status, 410);
  const browser = new Client(env);
  await browser.signIn(user.email, user.password);
  run(env, "UPDATE sign_in_challenges SET expires_at = 1");
  assert.equal((await browser.post("/api/login/code", { code: await totp(secret) })).status, 410);
});

test("GitHub sign-in asks for the code too", async (t) => {
  stubFetch(t);
  const env = consoleEnv(PROVIDERS);
  const { user, secret } = await protectedUser(env);
  run(env, "UPDATE users SET github_id = '4242' WHERE id = ?", user.id);
  const browser = new Client(env);
  const started = await browser.raw("/auth/github");
  const state = new URL(started.headers.get("Location")).searchParams.get("state");
  const back = await browser.raw(`/auth/github/callback?code=c&state=${state}`);
  assert.equal(back.headers.get("Location"), "/login/?step=code");
  assert.equal(browser.cookies.has("__Host-scout_session"), false);
  assert.equal((await browser.post("/api/login/code", { code: await totp(secret) })).status, 200);
});

test("a matching email does not add GitHub or Google to a protected account", async () => {
  const env = consoleEnv();
  const { user } = await protectedUser(env);
  const result = await userForIdentity(env.DB, { provider: "google", subject: "9", email: user.email, name: "" }, "", env);
  assert.match(result.error, /two-factor sign-in on/);
  assert.equal(one(env, "SELECT google_sub FROM users WHERE id = ?", user.id).google_sub, null);
});

test("a reset link changes the password but still asks for the code", async () => {
  const env = consoleEnv();
  const admin = await signedIn(env, "admin");
  const { user, secret } = await protectedUser(env);
  const { body } = await admin.client.post(`/api/team/users/${user.id}/reset`);
  const browser = new Client(env);
  const reset = await browser.post(`/api/resets/${new URL(body.link).searchParams.get("token")}`, { password: NEW_PASSWORD });
  assert.equal(reset.body.needs_code, true);
  assert.equal((await browser.get("/api/session")).status, 401);
  assert.equal((await browser.post("/api/login/code", { code: await totp(secret) })).status, 200);
});

test("five wrong codes stop guessing across browsers and email the owner; a recovery code still works", async (t) => {
  const emails = stubFetch(t);
  const env = consoleEnv({ RESEND_API_KEY: "k" });
  const { user, secret, codes } = await protectedUser(env);
  const wrong = await wrongFor(secret);
  for (let i = 0; i < 5; i++) {
    const guesser = new Client(env);
    await guesser.signIn(user.email, user.password);
    assert.equal((await guesser.post("/api/login/code", { code: wrong })).status, 400);
  }
  const owner = new Client(env);
  await owner.signIn(user.email, user.password);
  assert.equal((await owner.post("/api/login/code", { code: await totp(secret) })).status, 429);
  assert.equal(emails.filter((e) => /Too many wrong sign-in codes/.test(e.subject)).length, 1);
  assert.equal((await owner.post("/api/login/code", { code: codes[0] })).status, 200);
});

test("a parallel burst of guesses cannot slip past the limit, or past the owner", async (t) => {
  const emails = stubFetch(t);
  const env = consoleEnv({ RESEND_API_KEY: "k" });
  const { user, secret } = await protectedUser(env);
  const wrong = await wrongFor(secret);
  const browsers = [];
  for (let i = 0; i < 8; i++) {
    const browser = new Client(env);
    await browser.signIn(user.email, user.password);
    browsers.push(browser);
  }
  const replies = await Promise.all(browsers.map((b) => b.post("/api/login/code", { code: wrong })));
  assert.ok(replies.filter((r) => r.status === 400).length <= 5);
  assert.ok(replies.some((r) => r.status === 429));
  assert.equal(actions(env).filter((a) => a === "user.code_limit").length, 1);
  assert.equal(emails.filter((e) => /Too many wrong/.test(e.subject)).length, 1);
});

test("a recovery code works once, however it is typed", async () => {
  const env = consoleEnv();
  const { user, codes } = await protectedUser(env);
  const typed = ` ${codes[3].toLowerCase().replaceAll("-", " ")} `;
  const browser = new Client(env);
  await browser.signIn(user.email, user.password);
  assert.equal((await browser.post("/api/login/code", { code: typed })).status, 200);
  assert.equal((await browser.get("/api/account")).body.two_factor.codes_left, 9);
  assert.ok(actions(env).includes("user.recovery_code"));
  const again = new Client(env);
  await again.signIn(user.email, user.password);
  assert.equal((await again.post("/api/login/code", { code: codes[3] })).status, 400);
});

test("one person's recovery code is no use to another", async () => {
  const env = consoleEnv();
  const ada = await protectedUser(env, "member", "ada@scout.test");
  const bo = await protectedUser(env, "member", "bo@scout.test");
  const browser = new Client(env);
  await browser.signIn(bo.user.email, bo.user.password);
  assert.equal((await browser.post("/api/login/code", { code: ada.codes[0] })).status, 400);
});

test("every two-factor change needs a recent proof, and that proof includes a code", async () => {
  const env = consoleEnv();
  const { client, user, secret } = await protectedUser(env);
  expireProof(env);
  for (const path of ["setup", "on", "off", "codes"]) {
    assert.equal((await client.post(`/api/account/two-factor/${path}`, { code: "123456" })).status, 403, path);
  }
  assert.equal((await client.post("/api/account/confirm", { password: user.password })).status, 400, "the password alone is not enough");
  assert.equal((await client.post("/api/account/two-factor/off")).status, 403);
  assert.equal((await client.post("/api/account/confirm", { password: user.password, code: await totp(secret) })).status, 200);
  assert.equal((await client.post("/api/account/two-factor/off")).status, 200);
});

test("turning it off removes the secret and codes, is audited and emailed", async (t) => {
  const emails = stubFetch(t);
  const env = consoleEnv({ RESEND_API_KEY: "k" });
  const { client, user } = await protectedUser(env);
  assert.equal((await client.post("/api/account/two-factor/off")).status, 200);
  assert.equal(one(env, "SELECT (SELECT COUNT(*) FROM two_factor) + (SELECT COUNT(*) FROM two_factor_codes) AS n").n, 0);
  assert.equal((await new Client(env).signIn(user.email, user.password)).body.needs_code, false);
  assert.ok(actions(env).includes("user.two_factor_off"));
  assert.match(emails.at(-1).subject, /turned off/);
  assert.equal((await client.post("/api/account/two-factor/off")).status, 409);
});

test("new recovery codes replace the old ones", async () => {
  const env = consoleEnv();
  const { client, user, codes } = await protectedUser(env);
  const fresh = (await client.post("/api/account/two-factor/codes")).body.codes;
  const browser = new Client(env);
  await browser.signIn(user.email, user.password);
  assert.equal((await browser.post("/api/login/code", { code: codes[0] })).status, 400);
  assert.equal((await browser.post("/api/login/code", { code: fresh[0] })).status, 200);
});

test("an admin with a recent proof can turn it off for someone, which signs that person out", async (t) => {
  const emails = stubFetch(t);
  const env = consoleEnv({ RESEND_API_KEY: "k" });
  const admin = await signedIn(env, "admin");
  const { client, user } = await protectedUser(env);
  const path = `/api/team/users/${user.id}/two-factor/off`;
  const member = await signedIn(env, "member", "bo@scout.test");
  assert.equal((await member.client.post(path)).status, 403);
  expireProof(env);
  assert.equal((await admin.client.post(path)).status, 403);
  assert.equal((await admin.client.post("/api/account/confirm", { password: admin.user.password })).status, 200);
  assert.equal((await admin.client.post(path)).status, 200);
  assert.equal((await client.get("/api/session")).status, 401);
  assert.equal((await new Client(env).signIn(user.email, user.password)).body.needs_code, false);
  assert.ok(actions(env).includes("user.two_factor_reset"));
  assert.deepEqual([emails.at(-1).to, /An admin turned off/.test(emails.at(-1).subject)], [[user.email], true]);
  assert.equal((await admin.client.post(`/api/team/users/${admin.user.id}/two-factor/off`)).status, 400);
});

test("only admins see who has two-factor on", async () => {
  const env = consoleEnv();
  const admin = await signedIn(env, "admin");
  const { client } = await protectedUser(env);
  assert.deepEqual((await admin.client.get("/api/team")).body.members.map((m) => m.has_two_factor).sort(), [0, 1]);
  assert.ok((await client.get("/api/team")).body.members.every((m) => !("has_two_factor" in m)));
});

test("signing out everywhere, or losing the account, cancels a sign-in waiting for its code", async () => {
  const env = consoleEnv();
  const admin = await signedIn(env, "admin");
  const { client, user, secret } = await protectedUser(env);
  const waiting = new Client(env);
  await waiting.signIn(user.email, user.password);
  await client.post("/api/account/sign-out-everywhere");
  assert.equal((await waiting.post("/api/login/code", { code: await totp(secret) })).status, 410);
  await waiting.signIn(user.email, user.password);
  await admin.client.post(`/api/team/users/${user.id}/disable`);
  assert.equal((await waiting.post("/api/login/code", { code: await totp(secret) })).status, 410);
});

test("removing and re-inviting someone does not take their two-factor off", async () => {
  const env = consoleEnv();
  const admin = await signedIn(env, "admin");
  const { user, secret } = await protectedUser(env);
  await admin.client.post(`/api/team/users/${user.id}/disable`);
  const { body } = await admin.client.post("/api/team/invites", { email: user.email, role: "member" });
  const token = new URL(body.link).searchParams.get("token");
  const back = new Client(env);
  assert.equal((await back.post(`/api/invites/${token}/accept`, { name: "Back", password: NEW_PASSWORD })).body.needs_code, true);
  assert.equal((await back.get("/api/session")).status, 401);
  assert.equal((await back.post("/api/login/code", { code: await totp(secret) })).status, 200);
});

test("Activity shows two-factor changes to admins, and to others only their own", async () => {
  const env = consoleEnv();
  const admin = await signedIn(env, "admin");
  const ada = await protectedUser(env, "member", "ada@scout.test");
  const guest = await signedIn(env, "guest");
  const seen = async (client) => (await client.get("/api/audit")).body.entries.filter((e) => e.action.includes("two_factor")).length;
  assert.deepEqual([await seen(admin.client), await seen(ada.client), await seen(guest.client)], [1, 1, 0]);
});

test("turning it on twice at once gives one working set of recovery codes", async () => {
  const env = consoleEnv();
  const { client, user } = await signedIn(env, "member");
  const code = await totp(fromBase32((await client.post("/api/account/two-factor/setup")).body.secret));
  const both = await Promise.all([1, 2].map(() => client.post("/api/account/two-factor/on", { code })));
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  const browser = new Client(env);
  await browser.signIn(user.email, user.password);
  assert.equal((await browser.post("/api/login/code", { code: both.find((r) => r.status === 200).body.codes[0] })).status, 200);
});

test("signing out the other devices also cancels a sign-in waiting for its code", async () => {
  const env = consoleEnv();
  const { client, user, secret } = await protectedUser(env);
  const waiting = new Client(env);
  await waiting.signIn(user.email, user.password);
  await client.post("/api/account/sessions/end-others");
  assert.equal((await waiting.post("/api/login/code", { code: await totp(secret) })).status, 410);
});

test("without the key nobody can turn it on, and those who have it are never let in without a code", async () => {
  const env = consoleEnv();
  const { user, secret, codes } = await protectedUser(env);
  env.TWO_FACTOR_KEY = "";
  const other = await signedIn(env, "member", "bo@scout.test");
  assert.equal((await other.client.get("/api/account")).body.two_factor.available, false);
  assert.equal((await other.client.post("/api/account/two-factor/setup")).status, 503);
  const browser = new Client(env);
  assert.equal((await browser.signIn(user.email, user.password)).body.needs_code, true);
  assert.equal((await browser.post("/api/login/code", { code: await totp(secret) })).status, 503);
  assert.equal((await browser.post("/api/login/code", { code: codes[0] })).status, 200);
});

test("guests who signed themselves in cannot use it, and every change needs the CSRF token", async () => {
  const env = consoleEnv();
  const { client, user } = await signedIn(env, "guest");
  for (const path of ["setup", "on", "off", "codes"]) {
    assert.equal((await client.post(`/api/account/two-factor/${path}`, {}, { "X-CSRF-Token": "x" })).status, 403, path);
  }
  run(env, "UPDATE users SET self_signup = 1 WHERE id = ?", user.id);
  assert.match((await client.post("/api/account/two-factor/setup")).body.error, /Guests/);
});

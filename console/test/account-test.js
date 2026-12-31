/* Settings → Account (SCO-341, SCO-342): your own name, password, sessions, sign-ins and data. */

import { test } from "node:test";
import assert from "node:assert/strict";

import { deviceLabel } from "../worker/user-agent.js";
import { addUser, Client, makeEnv, signedIn } from "./helpers.js";

const MAC_CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1";
const NEW_PASSWORD = "a brand new passphrase";
const PROVIDERS = { GITHUB_CLIENT_ID: "gh", GITHUB_CLIENT_SECRET: "s", GOOGLE_CLIENT_ID: "go", GOOGLE_CLIENT_SECRET: "s" };

const rowOf = (env, id) => env.DB.raw.prepare("SELECT * FROM users WHERE id = ?").get(id);
const actions = (env) => env.DB.raw.prepare("SELECT action FROM audit_log ORDER BY id").all().map((r) => r.action);
const expireProof = (env) => env.DB.raw.prepare("UPDATE sessions SET confirmed_at = 1").run();

/** GitHub, Google and Resend stand-ins; returns the emails sent. */
function stubFetch(t, { githubId = 4242, email = "someone@else.test" } = {}) {
  const emails = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const to = String(url);
    if (to.endsWith("/emails") && to.includes("resend")) {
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

/** Start connecting, then come back from the provider in `finisher`'s browser. */
async function connect(client, finisher = client) {
  const started = await client.post("/api/account/github/connect");
  if (started.status !== 200) return started;
  const state = new URL(started.body.url).searchParams.get("state");
  if (finisher !== client) finisher.cookies.set("__Host-scout_oauth", client.cookies.get("__Host-scout_oauth"));
  const back = await finisher.raw(`/auth/github/callback?code=c&state=${state}`);
  return { status: back.status, to: back.headers.get("Location") };
}

test("device labels are short names, never the raw user agent", () => {
  assert.equal(deviceLabel(MAC_CHROME), "Chrome on macOS");
  assert.equal(deviceLabel(IPHONE), "Safari on iPhone");
  assert.equal(deviceLabel(MAC_CHROME.replace("Safari/537.36", "Safari/537.36 Edg/140.0")), "Edge on macOS");
  assert.equal(deviceLabel("curl/8"), "");
  assert.equal(deviceLabel(null), "");
});

test("you can change your own name; it is trimmed, checked and audited", async () => {
  const env = makeEnv();
  const { client, user } = await signedIn(env, "guest");
  assert.equal((await client.post("/api/account/name", { name: "  Ada Lovelace " })).status, 200);
  assert.equal(rowOf(env, user.id).name, "Ada Lovelace");
  for (const name of ["", "   ", "x".repeat(81), "a\nb", 7]) assert.equal((await client.post("/api/account/name", { name })).status, 400);
  assert.ok(actions(env).includes("user.rename"));
});

test("sessions are listed by device, and one can be signed out", async () => {
  const env = makeEnv();
  const user = await addUser(env, "ada@scout.test", "member");
  const [mac, phone] = [new Client(env), new Client(env)];
  await mac.signIn(user.email, user.password, { "User-Agent": MAC_CHROME });
  await phone.signIn(user.email, user.password, { "User-Agent": IPHONE });
  const { body } = await mac.get("/api/account");
  assert.deepEqual(body.sessions.map((s) => [s.device, s.current]), [["Chrome on macOS", true], ["Safari on iPhone", false]]);
  assert.ok(!JSON.stringify(body).includes(env.DB.raw.prepare("SELECT token_hash FROM sessions").get().token_hash));
  assert.equal((await mac.post(`/api/account/sessions/${body.sessions[0].id}/end`)).status, 404, "not the one in use");
  assert.equal((await mac.post(`/api/account/sessions/${body.sessions[1].id}/end`)).status, 200);
  assert.equal((await phone.get("/api/session")).status, 401);
  assert.equal((await mac.get("/api/session")).status, 200);
});

test("nobody can sign out someone else's session", async () => {
  const env = makeEnv();
  const ada = await signedIn(env, "member", "ada@scout.test");
  const eve = await signedIn(env, "admin", "eve@scout.test");
  const [{ id }] = (await ada.client.get("/api/account")).body.sessions;
  assert.equal((await eve.client.post(`/api/account/sessions/${id}/end`)).status, 404);
  assert.equal((await eve.client.post("/api/account/sessions/end-others")).body.ended, 0);
  assert.equal((await ada.client.get("/api/session")).status, 200);
});

test("changing a password signs other devices out, voids reset links and emails the owner", async (t) => {
  const emails = stubFetch(t);
  const env = makeEnv({ RESEND_API_KEY: "k" });
  const { client, user } = await signedIn(env, "member");
  const other = new Client(env);
  await other.signIn(user.email, user.password);
  env.DB.raw.prepare("INSERT INTO password_resets (token_hash, user_id, created_by, expires_at) VALUES ('h', ?, ?, 9e15)").run(user.id, user.id);
  assert.equal((await client.post("/api/account/password", { password: "short" })).status, 400);
  assert.equal((await client.post("/api/account/password", { password: NEW_PASSWORD })).status, 200);
  assert.equal((await client.get("/api/session")).status, 200, "this device stays signed in");
  assert.equal((await other.get("/api/session")).status, 401);
  assert.equal(env.DB.raw.prepare("SELECT COUNT(*) AS n FROM password_resets").get().n, 0);
  assert.equal((await new Client(env).signIn(user.email, user.password)).status, 401);
  assert.equal((await new Client(env).signIn(user.email, NEW_PASSWORD)).status, 200);
  assert.deepEqual(emails.map((e) => e.to), [[user.email]]);
  assert.match(emails[0].subject, /Your password was changed/);
  assert.ok(!JSON.stringify(emails).includes(NEW_PASSWORD));
});

test("a session left open must confirm the current password first", async () => {
  const env = makeEnv(PROVIDERS);
  const { client, user } = await signedIn(env, "member");
  expireProof(env);
  assert.equal((await client.get("/api/account")).body.confirmed, false);
  for (const path of ["password", "github/connect", "github/disconnect"]) {
    assert.equal((await client.post(`/api/account/${path}`, { password: NEW_PASSWORD })).status, 403, path);
  }
  assert.equal((await client.post("/api/account/confirm", { password: "not it at all" })).status, 400);
  assert.equal((await client.post("/api/account/confirm", { password: user.password })).status, 200);
  assert.equal((await client.post("/api/account/password", { password: NEW_PASSWORD })).status, 200);
});

test("guessing the current password is rate-limited like signing in", async () => {
  const env = makeEnv();
  const { client, user } = await signedIn(env, "member");
  for (let i = 0; i < 5; i++) assert.equal((await client.post("/api/account/confirm", { password: "wrong guess here" })).status, 400);
  assert.equal((await client.post("/api/account/confirm", { password: user.password })).status, 429);
});

test("connecting GitHub needs no matching email, and then signs you in", async (t) => {
  stubFetch(t);
  const env = makeEnv(PROVIDERS);
  const { client, user } = await signedIn(env, "member");
  const done = await connect(client);
  assert.deepEqual(done, { status: 303, to: "/settings/?tab=account&connect=done" });
  assert.equal(rowOf(env, user.id).github_id, "4242");
  assert.equal((await client.get("/api/flash")).body.message, "GitHub is connected. You can sign in with it now.");
  assert.equal((await client.post("/api/account/github/connect")).status, 409);
});

test("only the session that started connecting can finish it", async (t) => {
  stubFetch(t);
  const env = makeEnv(PROVIDERS);
  const attacker = await signedIn(env, "member", "eve@scout.test");
  const victim = await signedIn(env, "admin", "ada@scout.test");
  assert.equal((await connect(attacker.client, victim.client)).to, "/settings/?tab=account&connect=failed");
  assert.equal(rowOf(env, victim.user.id).github_id, null);
  assert.equal(rowOf(env, attacker.user.id).github_id, null);
});

test("a GitHub account that belongs to someone else is refused", async (t) => {
  stubFetch(t);
  const env = makeEnv(PROVIDERS);
  const ada = await signedIn(env, "member", "ada@scout.test");
  const bo = await signedIn(env, "member", "bo@scout.test");
  await connect(ada.client);
  assert.equal((await connect(bo.client)).to, "/settings/?tab=account&connect=failed");
  assert.equal(rowOf(env, bo.user.id).github_id, null);
});

test("the last way to sign in can never be removed", async () => {
  const env = makeEnv(PROVIDERS);
  const { client, user } = await signedIn(env, "member");
  env.DB.raw.prepare("UPDATE users SET github_id = '1', google_sub = '2', password_hash = NULL WHERE id = ?").run(user.id);
  const both = await Promise.all([client.post("/api/account/github/disconnect"), client.post("/api/account/google/disconnect")]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  const row = rowOf(env, user.id);
  assert.ok(row.github_id || row.google_sub);
});

test("a provider this console cannot use does not count as another way in", async () => {
  const env = makeEnv({ GITHUB_CLIENT_ID: "gh", GITHUB_CLIENT_SECRET: "s" });
  const { client, user } = await signedIn(env, "member");
  env.DB.raw.prepare("UPDATE users SET github_id = '1', google_sub = '2', password_hash = NULL WHERE id = ?").run(user.id);
  assert.equal((await client.post("/api/account/github/disconnect")).status, 409);
});

test("a self-signed-up guest cannot change the account, but can end its sessions", async () => {
  const env = makeEnv(PROVIDERS);
  const { client, user } = await signedIn(env, "guest");
  env.DB.raw.prepare("UPDATE users SET self_signup = 1 WHERE id = ?").run(user.id);
  for (const [path, body] of [["name", { name: "X" }], ["password", { password: NEW_PASSWORD }], ["github/connect", {}], ["github/disconnect", {}]]) {
    assert.equal((await client.post(`/api/account/${path}`, body)).status, 403, path);
  }
  assert.equal((await client.post("/api/account/sessions/end-others")).status, 200);
});

test("account changes need the CSRF token", async () => {
  const env = makeEnv(PROVIDERS);
  const { client } = await signedIn(env, "member");
  for (const path of ["name", "confirm", "password", "github/connect", "github/disconnect", "sessions/end-others"]) {
    assert.equal((await client.post(`/api/account/${path}`, {}, { "X-CSRF-Token": "x" })).status, 403, path);
  }
});

test("the data download holds your own data and no secrets", async () => {
  const env = makeEnv();
  const ada = await signedIn(env, "member", "ada@scout.test");
  await signedIn(env, "member", "bo@scout.test");
  await ada.client.post("/api/account/name", { name: "Ada" });
  const { body } = await ada.client.get("/api/account/export");
  const text = JSON.stringify(body);
  assert.equal(body.export.account.email, "ada@scout.test");
  assert.equal(body.export.activity.length, 1);
  for (const secret of ["bo@scout.test", "pbkdf2", "hash", "csrf"]) assert.ok(!text.includes(secret), secret);
});

test("security emails stop at five a day per person, and the change still happens", async (t) => {
  const emails = stubFetch(t);
  const env = makeEnv({ RESEND_API_KEY: "k" });
  const { client } = await signedIn(env, "member");
  for (let i = 0; i < 7; i++) assert.equal((await client.post("/api/account/password", { password: `${NEW_PASSWORD} ${i}` })).status, 200);
  assert.equal(emails.length, 5);
});

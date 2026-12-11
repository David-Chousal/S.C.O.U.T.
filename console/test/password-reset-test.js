/* "Forgot your password?" (2026-12-11): a team member asks for their own reset link by email. The
 * reply never says whether the email has an account. */

import { test } from "node:test";
import assert from "node:assert/strict";

import { addUser, Client, makeEnv } from "./helpers.js";

function stubEmail() {
  const sent = [];
  return { sent, async send(message) { sent.push(message); return { messageId: `m${sent.length}` }; } };
}

const linkIn = (text) => /https:\/\/console\.test\/reset\/\?token=[\w-]+/.exec(text)?.[0];
const tokenOf = (url) => new URL(url).searchParams.get("token");

function ask(env, email, ip = "203.0.113.7") {
  return new Client(env).raw("/api/resets", { method: "POST", body: { email }, headers: { "CF-Connecting-IP": ip } })
    .then(async (response) => ({ status: response.status, body: await response.json() }));
}

test("a team member gets a reset link by email, and it sets a new password", async () => {
  const EMAIL = stubEmail();
  const env = makeEnv({ EMAIL });
  await addUser(env, "member@scout.test", "member");
  const { status, body } = await ask(env, " Member@Scout.test ");
  assert.equal(status, 200);
  assert.match(body.message, /If that email belongs to a team account/);
  assert.equal(EMAIL.sent.length, 1);
  assert.equal(EMAIL.sent[0].to, "member@scout.test");
  assert.match(EMAIL.sent[0].subject, /Reset your/);
  assert.match(EMAIL.sent[0].text, /on the sign-in page/);
  const url = linkIn(EMAIL.sent[0].text);
  assert.ok(url);
  const reset = await new Client(env).post(`/api/resets/${tokenOf(url)}`, { password: "a brand new password" });
  assert.equal(reset.status, 200);
  const login = await new Client(env).post("/api/login", { email: "member@scout.test", password: "a brand new password" });
  assert.equal(login.status, 200);
});

test("an unknown email gets the same reply and no email", async () => {
  const EMAIL = stubEmail();
  const env = makeEnv({ EMAIL });
  await addUser(env, "member@scout.test", "member");
  const known = await ask(env, "member@scout.test");
  const unknown = await ask(env, "nobody@scout.test");
  assert.equal(unknown.status, known.status);
  assert.deepEqual(unknown.body, known.body);
  assert.equal(EMAIL.sent.length, 1);
  const row = env.DB.raw.prepare("SELECT * FROM audit_log WHERE action = 'reset.request'").get();
  assert.equal(row.target, "n***@scout.test");
});

test("removed accounts and self-signed-up guests get no link", async () => {
  const EMAIL = stubEmail();
  const env = makeEnv({ EMAIL });
  const removed = await addUser(env, "gone@scout.test", "member");
  env.DB.raw.prepare("UPDATE users SET disabled = 1 WHERE id = ?").run(removed.id);
  const guest = await addUser(env, "visitor@scout.test", "guest");
  env.DB.raw.prepare("UPDATE users SET self_signup = 1 WHERE id = ?").run(guest.id);
  assert.equal((await ask(env, "gone@scout.test")).status, 200);
  assert.equal((await ask(env, "visitor@scout.test")).status, 200);
  assert.equal(EMAIL.sent.length, 0);
});

test("a newer link voids the older one", async () => {
  const EMAIL = stubEmail();
  const env = makeEnv({ EMAIL });
  await addUser(env, "member@scout.test", "member");
  await ask(env, "member@scout.test");
  await ask(env, "member@scout.test");
  const [first, second] = EMAIL.sent.map((m) => tokenOf(linkIn(m.text)));
  assert.equal((await new Client(env).get(`/api/resets/${first}`)).status, 410);
  assert.equal((await new Client(env).get(`/api/resets/${second}`)).status, 200);
});

test("requests are limited per address and per network", async () => {
  const EMAIL = stubEmail();
  const env = makeEnv({ EMAIL });
  await addUser(env, "member@scout.test", "member");
  for (let i = 0; i < 3; i += 1) assert.equal((await ask(env, "member@scout.test", `198.51.100.${i}`)).status, 200);
  assert.equal((await ask(env, "member@scout.test", "198.51.100.9")).status, 429);
  assert.equal(EMAIL.sent.length, 3);
  for (let i = 0; i < 5; i += 1) await ask(env, `n${i}@scout.test`, "192.0.2.1");
  const blocked = await ask(env, "other@scout.test", "192.0.2.1");
  assert.equal(blocked.status, 429);
  assert.match(blocked.body.error, /from here/);
});

test("when the day's link emails are spent, everyone is told the same thing", async () => {
  const EMAIL = stubEmail();
  const env = makeEnv({ EMAIL, EMAIL_DAILY_CAP_TOTAL: "0" });
  await addUser(env, "member@scout.test", "member");
  const known = await ask(env, "member@scout.test");
  const unknown = await ask(env, "nobody@scout.test");
  assert.equal(known.status, 429);
  assert.deepEqual(known.body, unknown.body);
  assert.equal(EMAIL.sent.length, 0);
});

test("with email not set up, the form says to ask an admin", async () => {
  const env = makeEnv();
  await addUser(env, "member@scout.test", "member");
  const { status, body } = await ask(env, "member@scout.test");
  assert.equal(status, 503);
  assert.match(body.error, /Ask an admin/);
});

test("the request is refused from another origin", async () => {
  const env = makeEnv({ EMAIL: stubEmail() });
  const response = await new Client(env).raw("/api/resets", { method: "POST", body: { email: "a@scout.test" }, headers: { Origin: "https://evil.test" } });
  assert.equal(response.status, 403);
});

/* "Sign in as guest": a view-only account with other people's emails masked, which can never be
 * promoted. Since 2026-12-10 every guest proves the email: a 6-digit code sent to it, or a verified
 * Google or GitHub sign-in. An invite for the same email takes the account over. */

import assert from "node:assert/strict";
import { test } from "node:test";

import { maskEmail } from "../worker/guests.js";
import { userForIdentity } from "../worker/users.js";
import { addUser, Client, makeEnv, signedIn } from "./helpers.js";

const inviteToken = (link) => new URL(link).searchParams.get("token");

/** A console whose email goes to an outbox instead of Resend. */
function guestEnv(extra = {}) {
  const outbox = [];
  const env = makeEnv({ EMAIL: { async send(message) { outbox.push(message); } }, ...extra });
  return { env, outbox };
}

/** The code in the newest email to this address. */
function codeFor(outbox, email) {
  const message = [...outbox].reverse().find((m) => m.to === email);
  return /\b(\d{6})\b/.exec(message.text)[1];
}

/** Ask for a code, read it from the email, and sign in with it. */
async function guest(context, name = "Visitor", email = "visitor@example.org") {
  const client = new Client(context.env);
  const sent = await client.post("/api/guest/code", { name, email });
  if (sent.status !== 200) return { client, reply: sent };
  const reply = await client.post("/api/guest", { name, email, code: codeFor(context.outbox, email) });
  return { client, reply };
}

test("a name, an email and the code sent to it sign in as a view-only guest", async () => {
  const context = guestEnv();
  const { client, reply } = await guest(context);
  assert.equal(reply.status, 200);
  const { body } = await client.get("/api/session");
  assert.equal(body.user.role, "guest");
  assert.equal(body.user.selfSignup, true);
  assert.equal(body.user.name, "Visitor");
  const write = await client.post("/api/fleet/buoys/1/tx-count", { tx_count: 2 });
  assert.equal(write.status, 403);
});

test("the code email comes from the console, names the code in its subject, and says when it expires", async () => {
  const context = guestEnv();
  await new Client(context.env).post("/api/guest/code", { name: "Visitor", email: "visitor@example.org" });
  const [message] = context.outbox;
  assert.equal(message.to, "visitor@example.org");
  const code = codeFor(context.outbox, "visitor@example.org");
  assert.match(message.subject, new RegExp(code));
  assert.match(message.text, /10 minutes/);
  assert.ok(message.html.includes(code));
  const audit = context.env.DB.raw.prepare("SELECT target, after_json FROM audit_log WHERE action = 'guest.code'").get();
  assert.equal(audit.target, "v***@example.org");
  assert.ok(!audit.after_json.includes(code), "the code never reaches the audit log");
});

test("without a code, or with a wrong one, nobody gets in", async () => {
  const context = guestEnv();
  const client = new Client(context.env);
  assert.equal((await client.post("/api/guest", { name: "V", email: "visitor@example.org" })).status, 400);
  await client.post("/api/guest/code", { name: "V", email: "visitor@example.org" });
  const right = codeFor(context.outbox, "visitor@example.org");
  const wrong = right === "000000" ? "111111" : "000000";
  const reply = await client.post("/api/guest", { name: "V", email: "visitor@example.org", code: wrong });
  assert.equal(reply.status, 400);
  assert.match(reply.body.error, /isn't right/);
  assert.equal((await client.get("/api/session")).status, 401);
});

test("a code works once, only for its own email, and only the newest one counts", async () => {
  const context = guestEnv();
  const client = new Client(context.env);
  await client.post("/api/guest/code", { name: "V", email: "visitor@example.org" });
  const first = codeFor(context.outbox, "visitor@example.org");
  await client.post("/api/guest/code", { name: "V", email: "visitor@example.org" });
  const second = codeFor(context.outbox, "visitor@example.org");
  if (first !== second) {
    assert.equal((await client.post("/api/guest", { name: "V", email: "visitor@example.org", code: first })).status, 400);
  }
  assert.equal((await client.post("/api/guest", { name: "V", email: "other@example.org", code: second })).status, 400);
  assert.equal((await client.post("/api/guest", { name: "V", email: "visitor@example.org", code: second })).status, 200);
  const again = await new Client(context.env).post("/api/guest", { name: "V", email: "visitor@example.org", code: second });
  assert.equal(again.status, 400);
});

test("five wrong tries spend the code", async () => {
  const context = guestEnv();
  const client = new Client(context.env);
  await client.post("/api/guest/code", { name: "V", email: "visitor@example.org" });
  const right = codeFor(context.outbox, "visitor@example.org");
  const wrong = right === "000000" ? "111111" : "000000";
  for (let i = 0; i < 5; i += 1) await client.post("/api/guest", { name: "V", email: "visitor@example.org", code: wrong });
  const reply = await client.post("/api/guest", { name: "V", email: "visitor@example.org", code: right });
  assert.equal(reply.status, 400);
  assert.match(reply.body.error, /new code/);
});

test("a code expires after 10 minutes", async () => {
  const context = guestEnv();
  const client = new Client(context.env);
  await client.post("/api/guest/code", { name: "V", email: "visitor@example.org" });
  context.env.DB.raw.prepare("UPDATE guest_codes SET expires_at = ?").run(Date.now() - 1);
  const reply = await client.post("/api/guest", { name: "V", email: "visitor@example.org", code: codeFor(context.outbox, "visitor@example.org") });
  assert.equal(reply.status, 400);
  assert.match(reply.body.error, /expired/);
});

test("a missing name or a bad email gets no code", async () => {
  const context = guestEnv();
  const client = new Client(context.env);
  assert.equal((await client.post("/api/guest/code", { name: "", email: "visitor@example.org" })).status, 400);
  assert.equal((await client.post("/api/guest/code", { name: "Visitor", email: "not-an-email" })).status, 400);
  assert.equal(context.outbox.length, 0);
});

test("the same email signs back in to the same guest account", async () => {
  const context = guestEnv();
  await guest(context);
  await guest(context, "Visitor again");
  assert.equal(context.env.DB.raw.prepare("SELECT COUNT(*) AS n FROM users").get().n, 1);
});

test("a team member's email gets no guest code", async () => {
  const context = guestEnv();
  await addUser(context.env, "member@scout.test", "member");
  const { client, reply } = await guest(context, "Impostor", "member@scout.test");
  assert.equal(reply.status, 409);
  assert.equal(context.outbox.length, 0);
  assert.equal((await client.get("/api/session")).status, 401);
});

test("one network can only ask for a few codes in 15 minutes, and one address for three", async () => {
  const context = guestEnv();
  const client = new Client(context.env);
  const perAddress = [];
  for (let i = 0; i < 4; i += 1) perAddress.push((await client.post("/api/guest/code", { name: "V", email: "same@example.org" })).status);
  assert.deepEqual(perAddress, [200, 200, 200, 429]);
  const other = guestEnv();
  const network = [];
  for (let i = 0; i < 7; i += 1) network.push((await new Client(other.env).post("/api/guest/code", { name: "V", email: `v${i}@example.org` })).status);
  assert.deepEqual(network.slice(0, 5), [200, 200, 200, 200, 200]);
  assert.equal(network[6], 429);
});

test("guest codes stop at the daily cap, which keeps the console inside Resend's 100 a day", async () => {
  const context = guestEnv({ GUEST_CODE_DAILY_CAP: "2" });
  const statuses = [];
  for (let i = 0; i < 3; i += 1) {
    context.env.DB.raw.prepare("DELETE FROM login_failures").run();
    statuses.push((await new Client(context.env).post("/api/guest/code", { name: "V", email: `v${i}@example.org` })).status);
  }
  assert.deepEqual(statuses, [200, 200, 429]);
  assert.equal(context.outbox.length, 2);
});

test("without email set up, the typed guest form says to use Google or GitHub", async () => {
  const env = makeEnv();
  const reply = await new Client(env).post("/api/guest/code", { name: "V", email: "visitor@example.org" });
  assert.equal(reply.status, 503);
  assert.match(reply.body.error, /Google or GitHub/);
});

test("a refused send leaves no code behind", async () => {
  const env = makeEnv({ EMAIL: { async send() { throw Object.assign(new Error("no"), { code: "E_REFUSED" }); } } });
  const reply = await new Client(env).post("/api/guest/code", { name: "V", email: "visitor@example.org" });
  assert.equal(reply.status, 502);
  assert.equal(env.DB.raw.prepare("SELECT COUNT(*) AS n FROM guest_codes").get().n, 0);
});

test("a self-signed-up guest sees other people's emails masked", async () => {
  const context = guestEnv();
  await addUser(context.env, "isabella@scout.test", "member");
  const { client } = await guest(context);
  const { body } = await client.get("/api/team");
  const emails = body.members.map((member) => member.email);
  assert.ok(emails.includes("i•••@scout.test"));
  assert.ok(!JSON.stringify(body).includes("isabella@scout.test"));
});

test("self-signed-up guests are not listed on the Team page; invited guests are", async () => {
  const context = guestEnv();
  await guest(context);
  await addUser(context.env, "advisor@scu.test", "guest");
  const { client: admin } = await signedIn(context.env, "admin");
  const emails = (await admin.get("/api/team")).body.members.map((member) => member.email);
  assert.ok(!emails.includes("visitor@example.org"));
  assert.ok(emails.includes("advisor@scu.test"));
});

test("an invited guest still sees emails in full", async () => {
  const env = makeEnv();
  await addUser(env, "isabella@scout.test", "member");
  const { client } = await signedIn(env, "guest", "advisor@scu.test");
  const { body } = await client.get("/api/team");
  assert.ok(body.members.some((member) => member.email === "isabella@scout.test"));
});

test("a self-signed-up guest cannot be promoted", async () => {
  const context = guestEnv();
  await guest(context);
  const { client: admin } = await signedIn(context.env, "admin");
  const id = context.env.DB.raw.prepare("SELECT id FROM users WHERE email = ?").get("visitor@example.org").id;
  const reply = await admin.post(`/api/team/users/${id}/role`, { role: "member" });
  assert.equal(reply.status, 400);
  assert.match(reply.body.error, /invite/i);
});

test("an invite for a self-signed-up guest's email takes the account over and ends its sessions", async () => {
  const context = guestEnv();
  const { client: visitor } = await guest(context, "John as a guest", "john@scout.test");
  const { client: admin } = await signedIn(context.env, "admin");
  const invite = await admin.post("/api/team/invites", { email: "john@scout.test", role: "member" });
  assert.equal(invite.status, 200);
  const owner = new Client(context.env);
  const accepted = await owner.post(`/api/invites/${inviteToken(invite.body.link)}/accept`,
    { name: "John Ryan", password: "correct horse battery" });
  assert.equal(accepted.status, 200);
  const user = context.env.DB.raw.prepare("SELECT role, self_signup, name FROM users WHERE email = ?").get("john@scout.test");
  assert.deepEqual({ ...user }, { role: "member", self_signup: 0, name: "John Ryan" });
  assert.equal((await visitor.get("/api/session")).status, 401);
  assert.equal((await guest(context, "John as a guest", "john@scout.test")).reply.status, 409);
});

test("Google or GitHub from the guest card makes a stranger a guest, under the same rules", async () => {
  const env = makeEnv();
  await addUser(env, "member@scout.test", "member");
  const result = await userForIdentity(env.DB,
    { provider: "google", subject: "g-7", email: "Visitor@Example.org", name: "Vera Visitor" }, "", env, { guest: true, ip: "1.2.3.4" });
  assert.equal(result.user.role, "guest");
  assert.equal(result.user.self_signup, 1);
  assert.equal(result.user.email, "visitor@example.org");
  assert.equal(result.user.google_sub, "g-7");
  assert.equal(result.user.name, "Vera Visitor");
  const again = await userForIdentity(env.DB,
    { provider: "google", subject: "g-7", email: "visitor@example.org", name: "" }, "", env, { guest: true, ip: "1.2.3.4" });
  assert.equal(again.user.id, result.user.id);
});

test("Google or GitHub from the team's sign-in still turns a stranger away, pointing to guest sign-in", async () => {
  const env = makeEnv();
  await addUser(env, "member@scout.test", "member");
  const result = await userForIdentity(env.DB,
    { provider: "github", subject: "9", email: "stranger@example.org", name: "" }, "", env);
  assert.match(result.error, /Ask an admin for an invite/);
  assert.match(result.error, /guest/);
});

test("a team member who picks Google on the guest card signs in as themselves", async () => {
  const env = makeEnv();
  await addUser(env, "member@scout.test", "member");
  const result = await userForIdentity(env.DB,
    { provider: "google", subject: "g-1", email: "member@scout.test", name: "" }, "", env, { guest: true, ip: "1.2.3.4" });
  assert.equal(result.user.role, "member");
  assert.equal(result.user.self_signup, 0);
});

test("a verified Google or GitHub sign-in for a guest's email signs in as that guest and keeps it a guest", async () => {
  const context = guestEnv();
  const { client: before } = await guest(context, "Owner", "owner@example.org");
  for (const options of [undefined, { guest: true, ip: "1.2.3.4" }]) {
    const result = await userForIdentity(context.env.DB,
      { provider: "github", subject: "42", email: "owner@example.org", name: "Owner" }, "", context.env, options);
    assert.equal(result.user.email, "owner@example.org");
    assert.equal(result.user.role, "guest");
    assert.equal(result.user.self_signup, 1, "still masked and never promotable");
  }
  assert.equal((await before.get("/api/session")).status, 401, "linking a provider ends the sessions opened before");
});

test("guest sign-ins through Google or GitHub share the network's guest limit", async () => {
  const env = makeEnv();
  const outcomes = [];
  for (let i = 0; i < 7; i += 1) {
    const result = await userForIdentity(env.DB,
      { provider: "google", subject: `g-${i}`, email: `v${i}@example.org`, name: "" }, "", env, { guest: true, ip: "9.9.9.9" });
    outcomes.push(result.user ? "in" : "limited");
  }
  assert.deepEqual(outcomes.slice(0, 5), ["in", "in", "in", "in", "in"]);
  assert.equal(outcomes[6], "limited");
});

test("the migration signs out every guest whose email was never proven", async () => {
  const sql = await import("node:fs").then((fs) => fs.readFileSync(new URL("../migrations/0021-guest-email-codes.sql", import.meta.url), "utf8"));
  assert.match(sql, /DELETE FROM sessions WHERE user_id IN \(SELECT id FROM users WHERE self_signup = 1\)/);
});

test("masking keeps the first letter and the domain", () => {
  assert.equal(maskEmail("isabella@scout.test"), "i•••@scout.test");
  assert.equal(maskEmail("device:Shore Pi"), "device:Shore Pi");
});

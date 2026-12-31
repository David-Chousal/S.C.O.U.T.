/* Team alerts: rules with no owner that email every member and admin (alerts/rules.js, evaluate.js). */

import assert from "node:assert/strict";
import { test } from "node:test";

import worker from "../worker/index.js";
import { HOURLY_CRON } from "../worker/alerts/evaluate.js";
import { APP_URL, Client, makeEnv, signedIn } from "./helpers.js";

const HOUR = 3600 * 1000;
const OFFLINE = { kind: "station", metric: null, op: null, value: 3, buoy_id: null };
const TEAM = { ...OFFLINE, team: true };

async function setup(t) {
  const sent = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => { sent.push(JSON.parse(init.body)); return new Response(JSON.stringify({ id: "e" }), { status: 200 }); };
  t.after(() => { globalThis.fetch = real; });
  const env = makeEnv({ RESEND_API_KEY: "re_test" });
  const { client: admin } = await signedIn(env, "admin", "admin@scout.test");
  const { client: member } = await signedIn(env, "member", "member@scout.test");
  const { client: guest } = await signedIn(env, "guest", "guest@scout.test");
  const pier = (await admin.post("/api/devices", { name: "Pier" })).body.id;
  const seen = (hoursAgo) => env.DB.raw.prepare("UPDATE devices SET last_seen_at = ? WHERE id = ?").run(Date.now() - hoursAgo * HOUR, pier);
  const hourly = async () => {
    const waits = [];
    await worker.scheduled({ cron: HOURLY_CRON, scheduledTime: Date.now() }, env, { waitUntil: (p) => waits.push(p) });
    await Promise.all(waits);
  };
  const to = () => sent.map((mail) => String(mail.to)).sort();
  return { env, admin, member, guest, sent, seen, hourly, to };
}

test("a team alert emails every member and admin once, with nothing to turn on, and never a guest", async (t) => {
  const { admin, member, sent, seen, hourly, to } = await setup(t);
  assert.equal((await admin.post("/api/alerts/rules", TEAM)).status, 200);
  seen(4);
  await hourly(); await hourly();
  assert.deepEqual(to(), ["admin@scout.test", "member@scout.test"]);
  assert.match(sent[0].text, /A team alert on the S\.C\.O\.U\.T\. Console fired/);
  const view = (await member.get("/api/alerts")).body;
  assert.equal(view.rules.length, 1);
  assert.equal(view.rules[0].team, true);
  assert.deepEqual(view.rules[0].firing_on.map((f) => f.station), ["Pier"], "listed once, not once per person");
});

test("only an admin can add, change or delete a team alert", async (t) => {
  const { env, admin, member } = await setup(t);
  assert.equal((await member.post("/api/alerts/rules", TEAM)).status, 403);
  const { id } = (await admin.post("/api/alerts/rules", TEAM)).body;
  assert.equal((await member.post(`/api/alerts/rules/${id}`, { enabled: false })).status, 403);
  assert.equal((await member.post(`/api/alerts/rules/${id}/delete`)).status, 403);
  assert.equal((await admin.post(`/api/alerts/rules/${id}`, { value: 5 })).status, 200);
  assert.equal((await member.get("/api/alerts")).body.rules[0].value, 5);
  assert.equal((await admin.post(`/api/alerts/rules/${id}/delete`)).status, 200);
  const actions = env.DB.raw.prepare("SELECT action FROM audit_log WHERE action LIKE 'alert.team.%' ORDER BY id").all().map((r) => r.action);
  assert.deepEqual(actions, ["alert.team.create", "alert.team.edit", "alert.team.delete"]);
});

test("a personal alert stays personal, even an admin's", async (t) => {
  const { admin, member, seen, hourly, to } = await setup(t);
  await admin.post("/api/alerts/switch", { enabled: true });
  await admin.post("/api/alerts/rules", OFFLINE);
  seen(4);
  await hourly();
  assert.deepEqual(to(), ["admin@scout.test"]);
  assert.equal((await member.get("/api/alerts")).body.rules.length, 0);
});

test("one person can stop team alerts without stopping them for anyone else", async (t) => {
  const { admin, member, seen, hourly, to } = await setup(t);
  await admin.post("/api/alerts/rules", TEAM);
  assert.equal((await member.post("/api/alerts/team", { enabled: false })).status, 200);
  assert.equal((await member.get("/api/alerts")).body.team_enabled, false);
  seen(4);
  await hourly();
  assert.deepEqual(to(), ["admin@scout.test"]);
  await member.post("/api/alerts/team", { enabled: true });
  await hourly();
  assert.deepEqual(to(), ["admin@scout.test", "member@scout.test"], "still offline, so turning it back on tells them");
});

test("a team alert email's link stops team alerts for that person only", async (t) => {
  const { env, admin, member, sent, seen, hourly } = await setup(t);
  await admin.post("/api/alerts/rules", TEAM);
  seen(4);
  await hourly();
  const mail = sent.find((m) => String(m.to) === "member@scout.test");
  const token = /\/alerts\/off\/\?token=([\w-]+)/.exec(mail.text)[1];
  assert.match(mail.text, /Stop emailing me team alerts/);
  const anyone = new Client(env);
  assert.equal((await anyone.get(`/api/alerts/off/${token}`)).body.team, true);
  const off = await worker.fetch(new Request(`${APP_URL}/api/alerts/off/${token}`, { method: "POST", headers: { "Content-Length": "0" } }), env);
  assert.equal(off.status, 200);
  assert.equal((await member.get("/api/alerts")).body.team_enabled, false);
  const adminView = (await admin.get("/api/alerts")).body;
  assert.equal(adminView.team_enabled, true);
  assert.equal(adminView.rules[0].enabled, true, "the rule itself stays on");
});

test("one person's pause holds the team alert for them, and it goes out after", async (t) => {
  const { env, admin, member, seen, hourly, to } = await setup(t);
  await admin.post("/api/alerts/rules", TEAM);
  await member.post("/api/alerts/delivery", { pause_hours: 24 });
  seen(4);
  await hourly();
  assert.deepEqual(to(), ["admin@scout.test"]);
  env.DB.raw.exec("UPDATE alert_prefs SET paused_until = 1");
  await hourly();
  assert.deepEqual(to(), ["admin@scout.test", "member@scout.test"]);
});

test("a disabled account gets no team alerts, and the alert outlives whoever set it", async (t) => {
  const { env, admin, seen, hourly, to } = await setup(t);
  await admin.post("/api/alerts/rules", TEAM);
  env.DB.raw.exec("UPDATE users SET disabled = 1 WHERE email = 'admin@scout.test'");
  seen(4);
  await hourly();
  assert.deepEqual(to(), ["member@scout.test"]);
});

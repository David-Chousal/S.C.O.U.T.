/* The "Shore station offline" email alert (alerts/evaluate.js, checked by the hourly cron). */

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

import worker from "../worker/index.js";
import { HOURLY_CRON } from "../worker/alerts/evaluate.js";
import { makeEnv, signedIn } from "./helpers.js";

const HOUR = 3600 * 1000;
const OFFLINE = { kind: "station", metric: null, op: null, value: 3, buoy_id: null };

async function setup(t) {
  const sent = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => { sent.push(JSON.parse(init.body)); return new Response(JSON.stringify({ id: "e" }), { status: 200 }); };
  t.after(() => { globalThis.fetch = real; });
  const env = makeEnv({ RESEND_API_KEY: "re_test" });
  const { client: admin } = await signedIn(env, "admin", "admin@scout.test");
  const { client } = await signedIn(env, "member", "member@scout.test");
  const pier = (await admin.post("/api/devices", { name: "Pier" })).body.id;
  const roof = (await admin.post("/api/devices", { name: "Roof" })).body.id;
  await client.post("/api/alerts/switch", { enabled: true });
  const seen = (id, hoursAgo) => env.DB.raw.prepare("UPDATE devices SET last_seen_at = ? WHERE id = ?").run(Date.now() - hoursAgo * HOUR, id);
  const hourly = async () => {
    const waits = [];
    await worker.scheduled({ cron: HOURLY_CRON, scheduledTime: Date.now() }, env, { waitUntil: (p) => waits.push(p) });
    await Promise.all(waits);
  };
  return { env, admin, client, sent, pier, roof, seen, hourly };
}

test("each station that goes offline emails once, and again only after it has come back", async (t) => {
  const { client, sent, pier, roof, seen, hourly } = await setup(t);
  assert.equal((await client.post("/api/alerts/rules", OFFLINE)).status, 200);
  await hourly();
  assert.equal(sent.length, 0, "a station that never connected is not offline");
  seen(pier, 4); seen(roof, 1);
  await hourly(); await hourly();
  assert.equal(sent.length, 1);
  assert.match(sent[0].subject, /Pier: Shore station offline for 3 h/);
  assert.match(sent[0].text, /4 h without a check-in/);
  assert.match(sent[0].html, /Open Stations/);
  assert.match(sent[0].html, /\/stations\//);
  const view = (await client.get("/api/alerts")).body;
  assert.deepEqual(view.rules[0].firing_on.map((f) => f.station), ["Pier"]);
  assert.equal(view.history[0].buoy_id, null);
  seen(roof, 5);
  await hourly();
  assert.equal(sent.length, 2, "the second station is told apart from the first");
  seen(pier, 0); await hourly(); seen(pier, 4); await hourly();
  assert.equal(sent.filter((m) => /Pier/.test(m.subject)).length, 2);
});

test("a revoked station never alerts, and stops showing as firing", async (t) => {
  const { admin, client, sent, pier, seen, hourly } = await setup(t);
  await client.post("/api/alerts/rules", OFFLINE);
  seen(pier, 4);
  await hourly();
  await admin.post(`/api/devices/${pier}/revoke`);
  await hourly();
  assert.equal(sent.length, 1);
  assert.deepEqual((await client.get("/api/alerts")).body.rules[0].firing_on, []);
});

test("an alert held while emails are paused goes out after, if the station is still offline", async (t) => {
  const { env, client, sent, pier, seen, hourly } = await setup(t);
  await client.post("/api/alerts/rules", OFFLINE);
  assert.equal((await client.post("/api/alerts/delivery", { pause_hours: 24 })).status, 200);
  seen(pier, 4);
  await hourly();
  assert.equal(sent.length, 0);
  env.DB.raw.exec("UPDATE alert_prefs SET paused_until = 1");
  await hourly();
  assert.equal(sent.length, 1);
  assert.match(sent[0].subject, /Pier/);
});

test("a station rule needs 1-336 hours and ignores a buoy", async (t) => {
  const { client } = await setup(t);
  assert.equal((await client.post("/api/alerts/rules", { ...OFFLINE, value: 0 })).status, 400);
  assert.equal((await client.post("/api/alerts/rules", { ...OFFLINE, value: 337 })).status, 400);
  await client.post("/api/alerts/rules", { ...OFFLINE, buoy_id: 1 });
  assert.equal((await client.get("/api/alerts")).body.rules[0].buoy_id, null);
});

test("migration 0026 keeps every rule, its state and its off links", () => {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  const dir = new URL("../migrations/", import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  const apply = (name) => db.exec(`BEGIN; ${readFileSync(new URL(name, dir), "utf8")}; COMMIT;`);
  files.filter((f) => f < "0026").forEach(apply);
  db.exec(`INSERT INTO users (id, email, role, created_at) VALUES ('u', 'a@scout.test', 'member', 1);
    INSERT INTO alert_rules (id, user_id, buoy_id, kind, value, created_at, updated_at) VALUES ('r', 'u', 1, 'silence', 18, 1, 1);
    INSERT INTO alert_state (rule_id, buoy_id, firing, since, last_sent_at, last_value, held) VALUES ('r', 1, 1, 5, 6, 20.5, 1);`);
  const columns = db.prepare("PRAGMA table_info(alert_off_links)").all().filter((c) => c.notnull || c.pk).map((c) => c.name);
  db.prepare(`INSERT INTO alert_off_links (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`)
    .run(...columns.map((c) => (c === "rule_id" ? "r" : c === "user_id" ? "u" : c.endsWith("_at") ? 9 : "h")));
  apply(files.find((f) => f.startsWith("0026")));
  assert.deepEqual({ ...db.prepare("SELECT * FROM alert_state").get() },
    { rule_id: "r", user_id: "u", buoy_id: 1, device_id: "", firing: 1, since: 5, last_sent_at: 6, last_value: 20.5, held: 1 });
  assert.equal(db.prepare("SELECT value FROM alert_rules").get().value, 18);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM alert_off_links").get().n, 1);
});

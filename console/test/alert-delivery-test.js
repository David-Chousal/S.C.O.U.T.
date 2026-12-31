/* When alert emails may go out: pause, quiet hours, held alerts and the Monday summary (SCO-341). */

import { test } from "node:test";
import assert from "node:assert/strict";

import worker from "../worker/index.js";
import { holdReason } from "../worker/alerts/delivery.js";
import { HOURLY_CRON } from "../worker/alerts/evaluate.js";
import { APP_URL, makeEnv, signedIn } from "./helpers.js";

const HOUR = 3600 * 1000;
const MONDAY = Date.UTC(2027, 0, 4, 10, 30);

function stubResend(t) {
  const sent = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    sent.push(JSON.parse(init.body));
    return Response.json({ id: "e" });
  };
  t.after(() => { globalThis.fetch = real; });
  return sent;
}

async function setup(t) {
  const sent = stubResend(t);
  const env = makeEnv({ RESEND_API_KEY: "k" });
  const admin = await signedIn(env, "admin", "dev-admin@scout.test");
  const token = (await admin.client.post("/api/devices", { name: "Shore" })).body.token;
  const { client, user } = await signedIn(env, "member", "member@scout.test");
  await client.post("/api/alerts/switch", { enabled: true });
  await client.post("/api/alerts/rules", { kind: "threshold", metric: "battery_v", op: "below", value: 3.2 });
  return { env, sent, token, client, user };
}

let seq = 0;
async function push(env, token, battery) {
  seq += 1;
  const timestamp = new Date(Date.now() - 60_000 + seq).toISOString().replace(/\.\d{3}Z$/, "Z");
  const text = JSON.stringify({ rows: [{ buoy_id: "SCOUT-01", record_seq: String(seq), timestamp_utc: timestamp, tx_count: "3", flags: "", battery_v: String(battery) }] });
  const response = await worker.fetch(new Request(`${APP_URL}/api/device/readings`, { method: "POST", body: text,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Content-Length": String(text.length) } }), env);
  assert.equal(response.status, 200);
}

const cron = (env, name, at) => worker.scheduled({ cron: name, scheduledTime: at }, env, { waitUntil() {} });

test("quiet hours follow the person's own zone and may cross midnight", () => {
  const prefs = { paused_until: null, quiet_start: 22, quiet_end: 7, quiet_zone: "Pacific/Honolulu" };
  const honolulu = (hour) => Date.UTC(2027, 0, 5, hour + 10);  // UTC-10, no daylight saving
  assert.equal(holdReason(prefs, honolulu(23)), "quiet hours");
  assert.equal(holdReason(prefs, honolulu(6)), "quiet hours");
  assert.equal(holdReason(prefs, honolulu(7)), null);
  assert.equal(holdReason(prefs, honolulu(12)), null);
  assert.equal(holdReason({ ...prefs, quiet_start: 9, quiet_end: 17 }, honolulu(12)), "quiet hours");
  assert.equal(holdReason({ ...prefs, paused_until: honolulu(13) }, honolulu(12)), "alerts are paused");
});

test("bad delivery settings are refused and change nothing", async (t) => {
  const { client } = await setup(t);
  for (const body of [{}, { pause_hours: 5 }, { quiet: { start: 24, end: 7, zone: "UTC" } }, { quiet: { start: 7, end: 7, zone: "UTC" } },
    { quiet: { start: 22, end: 7, zone: "Mars/Base" } }, { quiet: 3 }, { weekly_summary: "yes" }]) {
    assert.equal((await client.post("/api/alerts/delivery", body)).status, 400, JSON.stringify(body));
  }
  assert.deepEqual((await client.get("/api/alerts")).body.delivery, { paused_until: null, quiet: null, weekly_summary: false });
});

test("an alert that fires while paused waits, then goes out once if it is still true", async (t) => {
  const { env, sent, token, client } = await setup(t);
  await client.post("/api/alerts/delivery", { pause_hours: 1 });
  await push(env, token, 3.0);
  await cron(env, HOURLY_CRON, Date.now());
  assert.equal(sent.length, 0);
  const { history } = (await client.get("/api/alerts")).body;
  assert.deepEqual(history.map((h) => [h.status, h.reason]), [["held", "alerts are paused"]]);
  await cron(env, HOURLY_CRON, Date.now() + 2 * HOUR);
  await cron(env, HOURLY_CRON, Date.now() + 3 * HOUR);
  assert.equal(sent.length, 1);
  assert.match(sent[0].text, /the email waited until now/);
});

test("a held alert that cleared in the meantime is never sent", async (t) => {
  const { env, sent, token, client } = await setup(t);
  await client.post("/api/alerts/delivery", { pause_hours: 1 });
  await push(env, token, 3.0);
  await push(env, token, 4.0);
  await cron(env, HOURLY_CRON, Date.now() + 2 * HOUR);
  assert.equal(sent.length, 0);
});

test("changing one delivery setting leaves the others and the main switch alone", async (t) => {
  const { client } = await setup(t);
  const quiet = { start: 22, end: 7, zone: "Pacific/Honolulu" };
  await client.post("/api/alerts/delivery", { quiet });
  await client.post("/api/alerts/delivery", { weekly_summary: true });
  await client.post("/api/alerts/delivery", { pause_hours: 0 });
  const { body } = await client.get("/api/alerts");
  assert.equal(body.enabled, true);
  assert.deepEqual(body.delivery, { paused_until: null, quiet, weekly_summary: true });
});

test("the weekly summary goes out once, on Monday, to people who asked for it", async (t) => {
  const { env, sent, token, client } = await setup(t);
  await push(env, token, 3.9);
  const weekly = () => sent.filter((e) => /weekly/i.test(e.subject));
  await cron(env, "30 10 * * *", MONDAY).catch(() => undefined);
  assert.equal(weekly().length, 0, "nobody asked");
  await client.post("/api/alerts/delivery", { weekly_summary: true });
  await cron(env, "30 10 * * *", MONDAY + 24 * HOUR).catch(() => undefined);
  assert.equal(weekly().length, 0, "not on a Tuesday");
  await cron(env, "30 10 * * *", MONDAY).catch(() => undefined);
  await cron(env, "30 10 * * *", MONDAY).catch(() => undefined);
  assert.equal(weekly().length, 1);
  assert.deepEqual(weekly()[0].to, ["member@scout.test"]);
  assert.match(weekly()[0].text, /Battery: 3\.90 V/);
});

test("guests cannot change delivery settings", async () => {
  const { client } = await signedIn(makeEnv(), "guest");
  assert.equal((await client.post("/api/alerts/delivery", { weekly_summary: true })).status, 403);
});

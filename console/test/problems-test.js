/* Open problems (worker/problems.js): worked out from the buoys and stations on every read, so the
 * tests push packets and move check-in times, and never write a problem themselves. */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import worker from "../worker/index.js";
import { HOURLY_CRON } from "../worker/alerts/evaluate.js";
import { PROBLEM_FLAGS } from "../worker/problems.js";
import { APP_URL, makeEnv, signedIn } from "./helpers.js";

const HOUR = 3600 * 1000;
const iso = (ms) => `${new Date(ms).toISOString().slice(0, 19)}Z`;

async function setup() {
  const env = makeEnv();
  const admin = await signedIn(env, "admin", "admin@scout.test");
  const member = await signedIn(env, "member", "member@scout.test");
  const { id, token } = (await admin.client.post("/api/devices", { name: "Pier" })).body;
  const push = async (seq, at, fields = {}) => {
    const body = JSON.stringify({ rows: [{ buoy_id: "SCOUT-01", record_seq: String(seq), timestamp_utc: iso(at), tx_count: "3", flags: "", soh: "", ...fields }] });
    const response = await worker.fetch(new Request(`${APP_URL}/api/device/readings`, { method: "POST", body,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Content-Length": String(body.length) } }), env);
    assert.equal(response.status, 200);
  };
  const problems = async (who = member) => (await who.client.get("/api/problems")).body.problems;
  const run = (sql, ...values) => env.DB.raw.prepare(sql).run(...values);
  return { env, admin, member, stationId: id, push, problems, run };
}
async function hourly(env) {
  const waits = [];
  await worker.scheduled({ cron: HOURLY_CRON, scheduledTime: Date.now() }, env, { waitUntil: (p) => waits.push(p) });
  await Promise.all(waits);
}

test("a healthy fleet has no problems", async () => {
  const { push, problems } = await setup();
  await push(1, Date.now() - HOUR);
  assert.deepEqual(await problems(), []);
});

test("a serious flag is open from the first packet in a row that carried it, and clears with the next clean one", async () => {
  const { push, problems } = await setup();
  const now = Date.now();
  await push(1, now - 40 * HOUR, { flags: "HUMIDITY_HIGH" });
  await push(2, now - 32 * HOUR);
  await push(3, now - 24 * HOUR, { flags: "HUMIDITY_HIGH|SD_RETRY" });
  await push(4, now - 16 * HOUR, { flags: "HUMIDITY_HIGH", soh: "SD_INIT_FAIL" });
  const open = await problems();
  assert.deepEqual(open.map((p) => [p.key, p.since]), [
    ["buoy:1:HUMIDITY_HIGH", Date.parse(iso(now - 24 * HOUR))], ["buoy:1:SD_INIT_FAIL", Date.parse(iso(now - 16 * HOUR))]]);
  await push(5, now - 8 * HOUR);
  assert.deepEqual(await problems(), []);
});

test("a buoy silent past two of its slots is a problem; one never heard or disconnected is not", async () => {
  const { push, problems, run } = await setup();
  await push(1, Date.now() - 60 * HOUR);
  run("INSERT INTO buoys (buoy_id, label) VALUES (2, 'Spare')");
  assert.deepEqual((await problems()).map((p) => p.key), ["buoy:1:silent"]);
  run("UPDATE buoys SET disconnected_at = 1 WHERE buoy_id = 1");
  assert.deepEqual(await problems(), []);
});

test("a station is offline after two hours without a check-in, unless revoked or never connected", async () => {
  const { stationId, problems, run } = await setup();
  assert.deepEqual(await problems(), []);
  run("UPDATE devices SET last_seen_at = ? WHERE id = ?", Date.now() - 1.9 * HOUR, stationId);
  assert.deepEqual(await problems(), []);
  run("UPDATE devices SET last_seen_at = ? WHERE id = ?", Date.now() - 3 * HOUR, stationId);
  assert.deepEqual((await problems()).map((p) => [p.key, p.name]), [[`station:${stationId}:offline`, "Pier"]]);
  run("UPDATE devices SET revoked_at = 1");
  assert.deepEqual(await problems(), []);
});

test("one person at a time is on a problem; another can take over, and only they can let go", async () => {
  const { admin, member, push, problems } = await setup();
  await push(1, Date.now() - HOUR, { flags: "HUMIDITY_HIGH" });
  const key = "buoy:1:HUMIDITY_HIGH";
  assert.equal((await member.client.post("/api/problems/claim", { key })).status, 200);
  assert.equal((await problems())[0].claim.mine, true);
  assert.equal((await problems(admin))[0].claim.mine, false);
  assert.equal((await admin.client.post("/api/problems/claim", { key })).status, 200);
  assert.equal((await member.client.post("/api/problems/release", { key })).status, 409);
  assert.equal((await admin.client.post("/api/problems/release", { key })).status, 200);
  assert.equal((await problems())[0].claim, null);
  const actions = (await admin.client.get("/api/audit")).body.entries.map((e) => e.action).filter((a) => a.startsWith("problem."));
  assert.deepEqual(actions, ["problem.release", "problem.claim", "problem.claim"]);
});

test("a cleared problem cannot be claimed, bad keys are refused, and guests only read", async () => {
  const { env, member, push } = await setup();
  await push(1, Date.now() - HOUR, { flags: "HUMIDITY_HIGH" });
  assert.equal((await member.client.post("/api/problems/claim", { key: "buoy:1:silent" })).status, 409);
  assert.equal((await member.client.post("/api/problems/claim", { key: { a: 1 } })).status, 409);
  assert.equal((await member.client.post("/api/problems/release", {})).status, 409);
  const guest = await signedIn(env, "guest", "guest@scout.test");
  assert.equal((await guest.client.get("/api/problems")).body.problems.length, 1);
  assert.equal((await guest.client.post("/api/problems/claim", { key: "buoy:1:HUMIDITY_HIGH" })).status, 403);
});

test("the hourly run forgets claims on problems that cleared, so the next one starts unclaimed", async () => {
  const { env, member, push, problems } = await setup();
  await push(1, Date.now() - 3 * HOUR, { flags: "HUMIDITY_HIGH|TEMP_TIMEOUT" });
  await member.client.post("/api/problems/claim", { key: "buoy:1:HUMIDITY_HIGH" });
  await member.client.post("/api/problems/claim", { key: "buoy:1:TEMP_TIMEOUT" });
  await push(2, Date.now() - 2 * HOUR, { flags: "TEMP_TIMEOUT" });
  await hourly(env);
  await push(3, Date.now() - HOUR, { flags: "HUMIDITY_HIGH|TEMP_TIMEOUT" });
  assert.deepEqual((await problems()).map((p) => [p.flag, p.claim?.mine ?? null]), [["TEMP_TIMEOUT", true], ["HUMIDITY_HIGH", null]]);
});

test("the flags that open a problem are the ones the Dashboard calls failed", () => {
  const source = readFileSync(new URL("../web/src/lib/dashboard/metrics.ts", import.meta.url), "utf8");
  const failed = [...source.matchAll(/^\s*"?(\w+)"?: \{[^\n]*tone: "failed"/gm)].map((m) => m[1]);
  assert.deepEqual([...PROBLEM_FLAGS].sort(), failed.sort());
});

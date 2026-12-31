/* SD card import: a card fills in what the radio missed and nothing else changes: not when the buoy
 * was heard, not what it reports, not its delivery figures. */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { CARD_COLUMNS, CARD_WIDTHS, MAX_CARD_ROWS } from "../worker/card-import.js";
import { withoutPartDays } from "../worker/heat-stress-view.js";
import { APP_URL, makeEnv, signedIn } from "./helpers.js";
import worker from "../worker/index.js";

const DAY = Date.now() - 3 * 24 * 3600 * 1000;
const at = (i) => `${new Date(DAY + i * 1800_000).toISOString().slice(0, 19)}Z`;

function row(i, over = {}) {
  return { schema_version: "5", buoy_id: "SCOUT-01", timestamp_utc: at(i), record_seq: String(i), temp_c: "25.31", turbidity_adc: "812",
    turbidity_v: "0.654", turbidity_fau: "", battery_v: "3.91", uptime_s: String(1800 * (i + 1)), audio_file: "", flags: "", soh: "",
    fw_version: "0.2.0", internal_temp_c: "24.50", internal_humidity_pct: "41.2", lvl_anthro_cdb: "", lvl_mixed_cdb: "", lvl_bio_cdb: "",
    lvl_broad_cdb: "", ndsi_e4: "", snap_count: "", clip_count: "", tx_count: "3", settings_digest: "e674", ...over };
}
const cells = (r, width = 25) => CARD_COLUMNS.slice(0, width).map((name) => r[name]);
/** What the packet carries: the housing sensor's columns are on the card only. */
const packet = (i, over = {}) => row(i, { internal_temp_c: "", internal_humidity_pct: "", ...over });

async function setup(role = "member") {
  const env = makeEnv();
  env.DB.raw.exec("INSERT INTO buoys (buoy_id, label) VALUES (1, 'Reef north'), (2, 'Reef south')");
  const { client } = await signedIn(env, role);
  const admin = role === "admin" ? client : (await signedIn(env, "admin")).client;
  const { token } = (await admin.post("/api/devices", { name: "Pier" })).body;
  const push = (rows) => {
    const body = JSON.stringify({ rows });
    return worker.fetch(new Request(`${APP_URL}/api/device/readings`, { method: "POST", body,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Content-Length": String(body.length) } }), env);
  };
  const send = (rows, extra = {}) => client.post("/api/fleet/buoys/1/card", { rows, ...extra });
  const readings = async () => (await client.get("/api/readings?buoy=1&limit=1000")).body.readings;
  return { env, client, push, send, readings };
}
const counts = ({ body: { added, completed, unchanged, skipped } }) => ({ added, completed, unchanged, skipped });

test("the columns are the schema's, in its order", () => {
  const source = readFileSync(new URL("../../shore/scout_shore/schema.py", import.meta.url), "utf8");
  const packetSource = readFileSync(new URL("../../shore/scout_shore/packet.py", import.meta.url), "utf8");
  const names = (text) => [...text.matchAll(/^\s*(?:"(\w+)",|(\*ACOUSTIC_FIELDS),)/gm)].map((m) => m[1] ?? m[2]);
  const acoustic = [.../ACOUSTIC_FIELDS[^=]*= \(([^)]*)\)/.exec(packetSource)[1].matchAll(/"(\w+)"/g)].map((m) => m[1]);
  const columns = names(/^COLUMNS: [^=]*= \(([\s\S]*?)^\)/m.exec(source)[1]).flatMap((name) => (name === "*ACOUSTIC_FIELDS" ? acoustic : [name]));
  assert.deepEqual(CARD_COLUMNS, columns);
  assert.deepEqual(CARD_WIDTHS, [...[...source.matchAll(/^COLUMNS_V\d = COLUMNS\[:(\d+)\]/gm)].map((m) => Number(m[1])), columns.length]);
});

test("a card adds the readings the radio missed and completes the ones it delivered", async () => {
  const { push, send, readings } = await setup();
  assert.equal((await push([packet(0), packet(2)])).status, 200);
  const card = [0, 1, 2, 3].map((i) => cells(row(i)));
  assert.deepEqual(counts(await send(card, { preview: true })), { added: 2, completed: 2, unchanged: 0, skipped: 0 });
  assert.equal((await readings()).length, 2, "a preview stores nothing");
  assert.deepEqual(counts(await send(card)), { added: 2, completed: 2, unchanged: 0, skipped: 0 });
  const stored = await readings();
  assert.deepEqual(stored.map((r) => [r.record_seq, r.source, r.internal_humidity_pct]),
    [["3", "card", "41.2"], ["2", "radio", "41.2"], ["1", "card", "41.2"], ["0", "radio", "41.2"]]);
  assert.deepEqual(counts(await send(card)), { added: 0, completed: 0, unchanged: 4, skipped: 0 }, "the same card again changes nothing");
});

test("a blank cell on the card never erases a value", async () => {
  const { push, send, readings } = await setup();
  await push([packet(0, { temp_c: "26.00" })]);
  await send([cells(row(0, { temp_c: "", battery_v: "" }))]);
  const [stored] = await readings();
  assert.deepEqual([stored.temp_c, stored.battery_v], ["26.00", "3.91"]);
});

test("rows of older firmware are taken, and broken ones are counted, not stored", async () => {
  const { send, readings } = await setup();
  const result = await send([cells(row(0), 14), cells(row(1), 24), cells(row(2), 20), cells(row(3, { temp_c: "25.3x" })),
    cells(row(4, { timestamp_utc: "2026-12" })), cells(row(5, { buoy_id: "SCOUT-02" })), cells(row(6, { record_seq: "" })),
    cells(row(7, { audio_file: "x".repeat(65) })), "junk"]);
  assert.deepEqual(counts(result), { added: 2, completed: 0, unchanged: 0, skipped: 7 });
  assert.deepEqual((await readings()).map((r) => r.record_seq), ["1", "0"]);
});

test("an import leaves the buoy's status, routing, weekly count and battery alone", async () => {
  const { env, client, push, send } = await setup();
  await push([packet(0)]);
  const before = (await client.get("/api/fleet")).body.buoys[0];
  await send([cells(row(1, { battery_v: "3.20", flags: "HUMIDITY_HIGH" })), cells(row(2, { battery_v: "3.10" }))]);
  const after = (await client.get("/api/fleet")).body.buoys[0];
  assert.deepEqual(after, before);
  assert.equal(after.readings_7d, 1);
  assert.equal(env.DB.raw.prepare("SELECT COUNT(*) AS n FROM receptions").get().n, 1);
});

test("a packet that arrives after its card counts as delivered and keeps the card's columns", async () => {
  const { push, send, readings } = await setup();
  await send([cells(row(0))]);
  await push([packet(0)]);
  const [stored] = await readings();
  assert.deepEqual([stored.source, stored.internal_humidity_pct], ["radio", "41.2"]);
});

test("guests cannot import, and the buoy and batch size are checked", async () => {
  const guest = await setup("guest");
  assert.equal((await guest.send([cells(row(0))])).status, 403);
  const { client, send } = await setup();
  assert.equal((await client.post("/api/fleet/buoys/9/card", { rows: [cells(row(0))] })).status, 404);
  assert.equal((await send([])).status, 400);
  assert.equal((await send(Array.from({ length: MAX_CARD_ROWS + 1 }, (_, i) => [String(i)]))).status, 400);
  assert.equal((await send(undefined)).status, 400);
});

test("a full batch fits one request, and a whole import is one line in Activity", async () => {
  const { client, send } = await setup();
  const wide = { lvl_anthro_cdb: "-3972", lvl_mixed_cdb: "-4102", lvl_bio_cdb: "-4410", lvl_broad_cdb: "-3811", ndsi_e4: "-2210", snap_count: "1204",
    clip_count: "12", audio_file: "20261210/003000Z.WAV", flags: "POWER_CONSERVE|SD_RETRY|TURBIDITY_RANGE" };
  const batch = (from) => Array.from({ length: MAX_CARD_ROWS }, (_, i) => cells(row(0, { ...wide, record_seq: String(from + i) })));
  assert.equal((await send(batch(0))).body.added, MAX_CARD_ROWS);
  assert.equal((await send(batch(MAX_CARD_ROWS))).body.added, MAX_CARD_ROWS);
  const lines = (await client.get("/api/audit")).body.entries.filter((e) => e.action === "buoy.card_import");
  assert.deepEqual(lines.map((e) => e.target), ["Reef north"]);
});

test("a card pulled overnight does not turn that night into a day's heat stress", () => {
  const rows = (day, hours, source) => hours.map((h) => ({ timestamp_utc: `${day}T${String(h).padStart(2, "0")}:00:00Z`, source }));
  const night = [...rows("2026-12-02", [0, 1, 2, 3], "card"), ...rows("2026-12-02", [4], "radio")];
  const whole = rows("2026-12-01", [0, 7, 13], "card");
  assert.deepEqual(withoutPartDays([...whole, ...night]), [...whole, ...rows("2026-12-02", [4], "radio")]);
});

/* Field log (SCO-344): dated entries per buoy with photos. Everyone signed in reads it, members and
 * admins write it, every change is audited under the buoy, and photos go through the guarded R2 module. */

import assert from "node:assert/strict";
import { test } from "node:test";

import worker from "../worker/index.js";
import { FIELD_LOG_KINDS, MAX_PHOTO_BYTES, MAX_PHOTOS } from "../worker/field-log.js";
import { dumpSql } from "../worker/backup.js";
import { APP_URL, makeEnv, signedIn } from "./helpers.js";

const HOUR = 3600 * 1000;
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);

function fakeBucket() {
  const objects = new Map();
  return {
    objects,
    async put(key, body) { objects.set(key, new Uint8Array(await new Response(body).arrayBuffer())); return { key }; },
    async get(key) {
      const bytes = objects.get(key);
      return bytes ? { body: new Response(bytes).body, size: bytes.byteLength } : null;
    },
    async delete(keys) { [keys].flat().forEach((key) => objects.delete(key)); },
  };
}

async function setup(role = "member") {
  const env = makeEnv({ FILES: fakeBucket() });
  env.DB.raw.exec("INSERT INTO buoys (buoy_id, label) VALUES (1, 'Reef north'), (2, 'Reef south')");
  return { env, ...(await signedIn(env, role)) };
}

const entry = (over = {}) => ({ kind: "cleaned", happened_at: Date.now() - HOUR, note: "Wiped the turbidity window", ...over });
const add = (client, body = entry(), buoy = 1) => client.post(`/api/field-log/buoys/${buoy}`, body);
const list = async (client, query = "") => (await client.get(`/api/field-log${query}`)).body.entries;

/** POST raw photo bytes the way the browser does. */
function upload(client, id, bytes = PNG, headers = {}) {
  const cookie = [...client.cookies].map(([k, v]) => `${k}=${v}`).join("; ");
  return worker.fetch(new Request(`${APP_URL}/api/field-log/${id}/photos`, { method: "POST", body: bytes, headers: {
    "Content-Type": "image/png", "Content-Length": String(bytes.length), Origin: APP_URL, Cookie: cookie, "X-CSRF-Token": client.csrf, ...headers,
  } }), client.env);
}

test("a member logs work at the time it happened, and guests can read it", async () => {
  const { env, client } = await setup();
  const at = Date.now() - 5 * HOUR;
  const made = await add(client, entry({ happened_at: at }));
  assert.equal(made.status, 200);
  const { client: guest } = await signedIn(env, "guest");
  const [seen] = await list(guest, "?buoy=1");
  assert.deepEqual([seen.id, seen.buoy_id, seen.kind, seen.happened_at, seen.note], [made.body.id, 1, "cleaned", at, "Wiped the turbidity window"]);
  assert.ok(seen.created_at > at);
  assert.deepEqual(seen.photos, []);
});

test("entries come newest work first, for one buoy or for all", async () => {
  const { client } = await setup();
  await add(client, entry({ note: "newer", happened_at: Date.now() - HOUR }));
  await add(client, entry({ note: "older", happened_at: Date.now() - 48 * HOUR }));
  await add(client, entry({ note: "other buoy", happened_at: Date.now() - 2 * HOUR }), 2);
  assert.deepEqual((await list(client, "?buoy=1")).map((e) => e.note), ["newer", "older"]);
  assert.deepEqual((await list(client)).map((e) => e.note), ["newer", "other buoy", "older"]);
});

test("guests cannot add, edit, delete or attach", async () => {
  const { env, client } = await setup();
  const { id } = (await add(client)).body;
  const { client: guest } = await signedIn(env, "guest");
  assert.equal((await add(guest)).status, 403);
  assert.equal((await guest.post(`/api/field-log/${id}`, entry())).status, 403);
  assert.equal((await guest.post(`/api/field-log/${id}/delete`)).status, 403);
  assert.equal((await upload(guest, id)).status, 403);
  assert.equal((await list(client)).length, 1);
});

test("a bad kind, time, note or buoy is refused with a reason", async () => {
  const { client } = await setup();
  const bad = [entry({ kind: "exploded" }), entry({ happened_at: Date.now() + 24 * HOUR }), entry({ happened_at: "yesterday" }),
    entry({ happened_at: 0 }), entry({ note: "x".repeat(2001) }), entry({ kind: "other", note: " " })];
  for (const body of bad) {
    const reply = await add(client, body);
    assert.equal(reply.status, 400);
    assert.ok(reply.body.error.length > 10);
  }
  assert.equal((await add(client, entry(), 99)).status, 400);
  assert.equal((await client.get("/api/field-log?buoy=abc")).status, 400);
  assert.equal((await list(client)).length, 0);
});

test("every kind the form offers is accepted", async () => {
  const { client } = await setup();
  for (const kind of FIELD_LOG_KINDS) assert.equal((await add(client, entry({ kind }))).status, 200);
});

test("anyone who can write can correct an entry; the author stays", async () => {
  const { env, client, user } = await setup();
  const { id } = (await add(client)).body;
  const { client: admin } = await signedIn(env, "admin");
  const at = Date.now() - 30 * HOUR;
  assert.equal((await admin.post(`/api/field-log/${id}`, entry({ kind: "inspected", happened_at: at, note: "Looked only" }))).status, 200);
  const [seen] = await list(client);
  assert.deepEqual([seen.kind, seen.happened_at, seen.note, seen.author], ["inspected", at, "Looked only", user.email]);
  assert.equal((await admin.post("/api/field-log/nope", entry())).status, 400);
});

test("adding, editing and deleting are audited under the buoy's name", async () => {
  const { env, client } = await setup();
  const { id } = (await add(client)).body;
  await client.post(`/api/field-log/${id}`, entry({ note: "Wiped it twice" }));
  await client.post(`/api/field-log/${id}/delete`);
  const rows = env.DB.raw.prepare("SELECT action, target, before_json FROM audit_log WHERE action LIKE 'buoy.log%' ORDER BY id").all();
  assert.deepEqual(rows.map((r) => [r.action, r.target]), [["buoy.log_add", "Reef north"], ["buoy.log_edit", "Reef north"], ["buoy.log_delete", "Reef north"]]);
  // A deleted entry's words stay in the audit log, so a mistaken delete can be written again.
  assert.match(rows[2].before_json, /Wiped it twice/);
});

test("photos are stored, listed with their entry and served to anyone signed in", async () => {
  const { env, client } = await setup();
  const { id } = (await add(client)).body;
  const sent = await upload(client, id);
  assert.equal(sent.status, 200);
  const photo = (await sent.json()).id;
  assert.ok(env.FILES.objects.has(`field-photos/${photo}`));
  assert.deepEqual((await list(client))[0].photos, [photo]);
  const { client: guest } = await signedIn(env, "guest");
  const seen = await guest.raw(`/api/field-log/photos/${photo}`);
  assert.equal(seen.status, 200);
  assert.equal(seen.headers.get("Content-Type"), "image/png");
  assert.deepEqual(new Uint8Array(await seen.arrayBuffer()), PNG);
  assert.equal((await worker.fetch(new Request(`${APP_URL}/api/field-log/photos/${photo}`), env)).status, 401);
});

test("only PNG or JPEG bytes within the limits are kept, from this page only", async () => {
  const { env, client } = await setup();
  const { id } = (await add(client)).body;
  assert.equal((await upload(client, id, new TextEncoder().encode("<svg onload=alert(1)>"))).status, 400);
  assert.equal((await upload(client, id, new Uint8Array(MAX_PHOTO_BYTES + 1))).status, 413);
  assert.equal((await upload(client, id, PNG, { Origin: "https://evil.test" })).status, 403);
  assert.equal((await upload(client, id, PNG, { "X-CSRF-Token": "nope" })).status, 403);
  assert.equal((await upload(client, "nope")).status, 400);
  assert.equal(env.FILES.objects.size, 0);
  for (let i = 0; i < MAX_PHOTOS; i++) assert.equal((await upload(client, id)).status, 200);
  assert.equal((await upload(client, id)).status, 400);
});

test("removing a photo, an entry or a buoy removes its files and their share of the storage budget", async () => {
  const { env, client } = await setup("admin");
  const [first, second] = [(await add(client)).body.id, (await add(client)).body.id];
  const photo = (await (await upload(client, first)).json()).id;
  await upload(client, first);
  await upload(client, second);
  assert.equal((await client.post(`/api/field-log/photos/${photo}/delete`)).status, 200);
  assert.equal(env.FILES.objects.size, 2);
  assert.equal((await client.post(`/api/field-log/${first}/delete`)).status, 200);
  assert.equal(env.FILES.objects.size, 1);
  await client.post("/api/fleet/buoys/1/disconnect");
  assert.equal((await client.post("/api/fleet/buoys/1/delete")).status, 200);
  assert.equal(env.FILES.objects.size, 0);
  assert.equal(env.DB.raw.prepare("SELECT COUNT(*) AS n FROM field_log").get().n, 0);
  assert.equal(env.DB.raw.prepare("SELECT COUNT(*) AS n FROM storage_objects WHERE key LIKE 'field-photos/%'").get().n, 0);
});

test("the nightly backup holds the log, entries before their photos", async () => {
  const { env, client } = await setup();
  const { id } = (await add(client)).body;
  await upload(client, id);
  const dump = await dumpSql(env.DB);
  assert.ok(dump.indexOf('INSERT INTO "field_log" ') > 0);
  assert.ok(dump.indexOf('INSERT INTO "field_log" ') < dump.indexOf('INSERT INTO "field_log_photos" '));
});

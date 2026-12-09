/* Team's "last active" and the names Activity shows (audit 1, TM1 and DV2). */

import assert from "node:assert/strict";
import { test } from "node:test";

import { addUser, makeEnv, signedIn } from "./helpers.js";

test("the team list says when each person was last active; someone never signed in has none", async () => {
  const env = makeEnv();
  const before = Date.now();
  await addUser(env, "quiet@scout.test", "member");
  const { client } = await signedIn(env, "admin", "boss@scout.test");
  const { members } = (await client.get("/api/team")).body;
  const boss = members.find((m) => m.email === "boss@scout.test");
  const quiet = members.find((m) => m.email === "quiet@scout.test");
  assert.ok(boss.last_active_at >= before);
  assert.equal(quiet.last_active_at, null);
});

test("activity carries the person's name beside the label it keeps, so a guest sees names, not masked emails", async () => {
  const env = makeEnv();
  const { client, user } = await signedIn(env, "admin", "boss@scout.test");
  env.DB.raw.prepare("UPDATE users SET name = 'Ada Boss' WHERE id = ?").run(user.id);
  await client.post("/api/devices", { name: "Kaneohe shore" });
  const guest = await signedIn(env, "guest", "visitor@scout.test");
  env.DB.raw.prepare("UPDATE users SET self_signup = 1 WHERE email = 'visitor@scout.test'").run();
  const [entry] = (await guest.client.get("/api/audit")).body.entries;
  assert.equal(entry.actor_name, "Ada Boss");
  assert.match(entry.actor_label, /•••@/);
});

test("activity carries each person's role, so lists can leave guests out", async () => {
  const env = makeEnv();
  const { client } = await signedIn(env, "admin", "boss@scout.test");
  await client.post("/api/devices", { name: "Kaneohe shore" });
  const [entry] = (await client.get("/api/audit")).body.entries;
  assert.equal(entry.actor_role, "admin");
});

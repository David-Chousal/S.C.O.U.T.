/* The REST API under /api/v1 (Phase B, SCO-240), for scripts and notebooks with a personal API
 * token. Documented in openapi.json, which is public. Bearer tokens, not cookies, so there is no
 * CSRF to guard; every call is checked against the token's scopes and its owner's role.
 * Firmware upload and cancel (SCO-312) are in firmware.js. */

import { cancelFirmware, FIRMWARE_UPLOAD, listFirmware, uploadFirmware } from "./firmware.js";
import { buoyConfig, listBuoys, requestSettings, requestTxCount } from "./fleet.js";
import { heatStressView } from "./heat-stress-view.js";
import { apiError, json, SECURITY_HEADERS } from "./http.js";
import openapi from "./openapi.json" with { type: "json" };
import { pageQuery, readingsCsv, readingsPage } from "./readings.js";
import { can } from "./roles.js";
import { authenticateToken } from "./tokens.js";

const READINGS = /^\/api\/v1\/buoys\/(\d{1,5})\/readings$/;
const TX_COUNT = /^\/api\/v1\/buoys\/(\d{1,5})\/tx-count$/;
const HEAT_STRESS = /^\/api\/v1\/buoys\/(\d{1,5})\/heat-stress$/;
const SETTINGS = /^\/api\/v1\/buoys\/(\d{1,5})\/settings$/;
const FIRMWARE_CANCEL = /^\/api\/v1\/firmware\/([\w-]{1,64})\/cancel$/;

async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  }
}

/** One page of readings as JSON, or as CSV with the next page's cursor in a header. */
async function readings(env, url, buoyId) {
  const query = pageQuery(url.searchParams);
  if (query.error) return apiError(query.error, 400);
  const page = await readingsPage(env.DB, buoyId, query);
  if (query.format === "json") return json({ readings: page.readings, next_cursor: page.nextCursor });
  return new Response(readingsCsv(page.readings), { headers: {
    ...SECURITY_HEADERS, "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="scout-buoy-${buoyId}.csv"`,
    ...(page.nextCursor ? { "X-Next-Cursor": page.nextCursor } : {}),
  } });
}

/** Who is asking, and with which token; `token` is null for the console's own Run key. */
const me = (user, token) => json({ user: { email: user.email, name: user.name, role: user.role }, token });

/** Every read of the REST API. The Developer page's Run key uses it too, with the person's session
 * (api.js), so what it shows is what a script gets. */
export async function restReads(env, url, path, user, token = null) {
  if (path === "/api/v1/me") return me(user, token);
  if (path === "/api/v1/openapi.json") return json(openapi);
  if (path === "/api/v1/buoys") return json({ buoys: await listBuoys(env.DB) });
  if (path === "/api/v1/settings") return json({ buoys: await listBuoys(env.DB), firmware: buoyConfig });
  if (path === "/api/v1/heat-stress") return json(await heatStressView(env.DB));
  const heat = HEAT_STRESS.exec(path);
  if (heat) {
    const view = await heatStressView(env.DB, Date.now(), heat[1]);
    return view.buoys.length ? json(view.buoys[0]) : apiError("No such buoy.", 404);
  }
  const buoy = READINGS.exec(path);
  if (buoy) return readings(env, url, buoy[1]);
  const firmware = FIRMWARE_UPLOAD.exec(path);
  if (firmware) return json({ jobs: await listFirmware(env.DB, firmware[1]) });
  return null;
}

export async function handleRest(request, env, path) {
  if (path === "/api/v1/openapi.json" && request.method === "GET") return json(openapi);
  const auth = await authenticateToken(env.DB, request);
  if (!auth) return apiError("Send a valid API token: Authorization: Bearer sct_…", 401);
  if (request.method === "GET") {
    // Any valid token may ask what it is.
    if (path !== "/api/v1/me" && !auth.scopes.includes("read:telemetry")) return apiError("This token lacks the read:telemetry scope.", 403);
    return (await restReads(env, new URL(request.url), path, auth.user, auth.token)) ?? apiError("not found", 404);
  }
  const txCount = TX_COUNT.exec(path);
  const settings = SETTINGS.exec(path);
  if (request.method === "POST" && (txCount || settings)) {
    if (!auth.scopes.includes("write:settings")) return apiError("This token lacks the write:settings scope.", 403);
    if (!can(auth.user, "settings.write")) return apiError("The token's owner cannot change settings.", 403);
    const body = await readJson(request);
    if (!body) return apiError("Send a JSON object.", 400);
    const result = txCount
      ? await requestTxCount(env.DB, auth.user, txCount[1], body.tx_count)
      : await requestSettings(env.DB, auth.user, settings[1], body.settings);
    return result.error ? apiError(result.error, 400) : json(result);
  }
  const upload = FIRMWARE_UPLOAD.exec(path);
  const cancel = FIRMWARE_CANCEL.exec(path);
  if (request.method === "POST" && (upload || cancel)) return firmwareWrite(request, env, auth, upload, cancel);
  return apiError("not found", 404);
}

/** Upload or cancel firmware (SCO-312): the token needs write:firmware and its owner must be an admin. */
async function firmwareWrite(request, env, auth, upload, cancel) {
  if (!auth.scopes.includes("write:firmware")) return apiError("This token lacks the write:firmware scope.", 403);
  if (!can(auth.user, "firmware.write")) return apiError("Only an admin's token can upload or cancel firmware.", 403);
  const result = upload
    ? await uploadFirmware(env.DB, auth.user, upload[1], new Uint8Array(await request.arrayBuffer()))
    : await cancelFirmware(env.DB, auth.user, cancel[1]);
  return result.error ? apiError(result.error, result.status) : json(result);
}

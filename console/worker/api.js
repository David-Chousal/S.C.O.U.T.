/* The console's JSON API, which the static front end (console/web) calls (ADR-0012, SCO-238).
 *
 * Every POST must be JSON (a cross-site HTML form cannot send that without a CORS preflight,
 * which this Worker never grants), from this origin, and, when signed in, carry the session's
 * CSRF token in X-CSRF-Token. Roles are checked here on every write (roles.js); the front end's
 * disabled controls are only a courtesy. Replies use the envelope { ok, ...data } / { ok:false, error }. */

import { readAccount, writeAccount } from "./account-api.js";
import { setDelivery } from "./alerts/delivery.js";
import { sendSecurityNotice } from "./security-mail.js";
import { alertsView, createRule, deleteRule, offLinkInfo, setAlertsEnabled, updateRule, useOffLink } from "./alerts/rules.js";
import { sendTestEmail } from "./alerts/send.js";
import { handleAssistant } from "./assistant/route.js";
import { usageToday } from "./assistant/usage.js";
import { recent } from "./audit.js";
import { CARD_JSON_BYTES, importCard } from "./card-import.js";
import { constantTimeEqual } from "./crypto.js";
import { createDevice, deleteDevice, listDevices, requestWifiSetup, revokeDevice } from "./device.js";
import {
  addBuoy, buoyConfig, deleteBuoy, disconnectBuoy, estimates, listBuoys, renameBuoy, requestSettings, requestTxCount,
  restoreDefaults, setCommandStation, SLOT_LABELS,
} from "./fleet.js";
import {
  addFieldLogEntry, addFieldLogPhoto, buoyPhotoKeys, deleteFieldLogEntry, deleteFieldLogPhoto, editFieldLogEntry, listFieldLog,
  MAX_PHOTO_BYTES, serveFieldLogPhoto,
} from "./field-log.js";
import { apiError, clearCookie, clientIp, CODE_COOKIE, json, sameOrigin, SESSION_COOKIE } from "./http.js";
import { lastBackup } from "./backup.js";
import { createDashboard, deleteDashboard, listDashboards, saveDashboard } from "./dashboards.js";
import { MAX_IMAGE_BYTES, serveReportImage, uploadReportImage } from "./report-images.js";
import { createReportLayout, deleteReportLayout, listReportLayouts, saveReportLayout, setDefaultTemplate } from "./report-layouts.js";
import { guestSignIn, maskReply, requestGuestCode } from "./guests.js";
import { heatStressView } from "./heat-stress-view.js";
import { setMmm } from "./mmm.js";
import { listReadings, readingsQuery } from "./readings.js";
import { sendLinkEmail } from "./mail.js";
import { REQUEST_SENT, requestReset } from "./password-reset.js";
import { createReport, download, listReports, newLink, REPORT_COLUMNS } from "./reports.js";
import { configured } from "./oauth.js";
import { can } from "./roles.js";
import { BUDGET, guardedDelete, usage } from "./storage.js";
import { createToken, EXPIRY_DAYS, listTokens, revokeToken, SCOPES } from "./tokens.js";
import { destroySession, destroyUserSessions, loadSession, passwordSignIn } from "./sessions.js";
import { beginSignIn, finishSignIn } from "./two-factor.js";
import { turnOffFor } from "./two-factor-settings.js";
import {
  acceptInviteWithPassword, createInvite, createResetLink, listUsers, openInvites, resetPassword,
  revokeInvite, setDisabled, setRole, validInvite, validReset,
} from "./users.js";

const MAX_JSON_BYTES = 16_384;

/** Saved report documents (worker/report-layouts.js) may be up to 64 KB, a batch of SD card rows
 * (card-import.js) 240 KB; everything else 16 KB. */
const REPORT_JSON_BYTES = 64 * 1024 + 1024;
const CARD_IMPORT = /^\/api\/fleet\/buoys\/(\d{1,5})\/card$/;
function jsonLimit(path) {
  if (CARD_IMPORT.test(path)) return CARD_JSON_BYTES;
  return path.startsWith("/api/report-layouts") ? REPORT_JSON_BYTES : MAX_JSON_BYTES;
}

/** The body as text, read a chunk at a time and abandoned once it passes `limit` bytes, so an
 * oversized request is never buffered whole. Null when it is too large. */
async function readCapped(request, limit) {
  if (Number(request.headers.get("Content-Length") || 0) > limit) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    all.set(chunk, at);
    at += chunk.byteLength;
  }
  return new TextDecoder().decode(all);
}

async function readJson(request, limit = MAX_JSON_BYTES) {
  if (!(request.headers.get("Content-Type") || "").startsWith("application/json")) return null;
  const text = await readCapped(request, limit);
  if (text === null) return null;
  try {
    const body = JSON.parse(text || "{}");
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

/** A JSON reply that also starts a session (sign-in, invite accepted, password reset), or with
 * two-factor on says a code is still needed. */
async function withSession(request, env, user) {
  const { needsCode, cookie } = await beginSignIn(request, env, user);
  const response = json({ needs_code: needsCode });
  response.headers.append("Set-Cookie", cookie);
  return response;
}

async function withCode(request, env, code) {
  const result = await finishSignIn(request, env, code);
  if (result.error) return apiError(result.error, result.status);
  const response = json({});
  response.headers.append("Set-Cookie", result.cookie);
  response.headers.append("Set-Cookie", clearCookie(CODE_COOKIE));
  return response;
}

function actorOf(session) {
  return { id: session.user.id, email: session.user.email, name: session.user.name || "", label: session.user.email };
}

function link(env, kind, token) {
  return new URL(`/${kind}/?token=${token}`, env.APP_URL).toString();
}

/** Routes that work without a session. Returns null when the path is not one of them. */
async function signedOut(request, env, path, body) {
  if (path === "/api/providers") return json({ github: configured("github", env), google: configured("google", env) });
  if (path === "/api/login" && request.method === "POST") {
    const email = String(body.email || "").trim();
    const result = await passwordSignIn(env.DB, email, String(body.password || ""), clientIp(request));
    return result.user ? withSession(request, env, result.user) : apiError(result.error, 401);
  }
  if (path === "/api/login/code" && request.method === "POST") return withCode(request, env, body.code);
  // A guest proves the email (2026-12-10): ask for a code, then sign in with it.
  if (path === "/api/guest/code" && request.method === "POST") {
    const result = await requestGuestCode(env, String(body.name || ""), String(body.email || ""), clientIp(request));
    return result.ok ? json({ ok: true }) : apiError(result.error, result.status);
  }
  if (path === "/api/guest" && request.method === "POST") {
    const result = await guestSignIn(env.DB, String(body.name || ""), String(body.email || ""), String(body.code || ""));
    return result.user ? withSession(request, env, result.user) : apiError(result.error, result.status);
  }
  const file = /^\/api\/reports\/([\w-]{1,64})\/file$/.exec(path);
  if (file && request.method === "GET") {
    const got = await download(env, file[1], new URL(request.url).searchParams.get("t") || "");
    if (got.error) return apiError(got.error, got.status);
    return new Response(got.body, { headers: {
      "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${got.filename}"`,
      "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
    } });
  }
  const invite = /^\/api\/invites\/([\w-]{1,64})(\/accept)?$/.exec(path);
  if (invite) {
    const [, token, accept] = invite;
    if (!accept && request.method === "GET") {
      const found = await validInvite(env.DB, token);
      return found ? json({ invite: { email: found.email, role: found.role } })
        : apiError("This invite has expired, was revoked, or was already used.", 410);
    }
    if (accept && request.method === "POST") {
      const result = await acceptInviteWithPassword(env.DB, token, String(body.name || "").trim(), String(body.password || ""));
      return result.user ? withSession(request, env, result.user) : apiError(result.error, 400);
    }
  }
  // "Forgot your password?": the same reply whether or not the email has an account.
  if (path === "/api/resets" && request.method === "POST") {
    const result = await requestReset(env, String(body.email || ""), clientIp(request), (kind, token) => link(env, kind, token));
    return result.ok ? json({ message: REQUEST_SENT }) : apiError(result.error, result.status);
  }
  const reset = /^\/api\/resets\/([\w-]{1,64})$/.exec(path);
  if (reset) {
    if (request.method === "GET") {
      return (await validReset(env.DB, reset[1])) ? json({})
        : apiError("This reset link has expired or was already used.", 410);
    }
    const result = await resetPassword(env.DB, reset[1], String(body.password || ""));
    if (!result.user) return apiError(result.error, 400);
    await sendSecurityNotice(env, { ...result.user, label: result.user.email }, "Your password was changed");
    return withSession(request, env, result.user);
  }
  return null;
}

async function reads(env, path, session, url) {
  if (path === "/api/account" || path.startsWith("/api/account/")) return readAccount(env, path, session);
  switch (path) {
    case "/api/session":
      return json({ user: session.user, csrf: session.csrf });
    case "/api/fleet":
      return json({ buoys: await listBuoys(env.DB), estimates, slotLabels: SLOT_LABELS });
    case "/api/settings":
      return json({ buoys: await listBuoys(env.DB), firmware: buoyConfig, estimates });
    case "/api/heat-stress":
      return json(await heatStressView(env.DB));
    case "/api/team":
      return json({ members: await listUsers(env.DB, { withTwoFactor: can(session.user, "users.two_factor") }), invites: await openInvites(env.DB) });
    case "/api/devices":
      return json({ devices: await listDevices(env.DB) });
    case "/api/audit":
      return json({ entries: await recent(env.DB, session.user) });
    case "/api/storage":
      if (!can(session.user, "storage.read")) return apiError("Only admins see file storage.", 403);
      return json({ usage: await usage(env.DB), budget: BUDGET, lastBackup: await lastBackup(env.DB), bound: Boolean(env.FILES),
        assistant: await usageToday(env.DB) });
    case "/api/alerts":
      return json(await alertsView(env, session.user));
    case "/api/dashboards":
      return json({ dashboards: await listDashboards(env.DB, session.user.id) });
    case "/api/report-layouts":
      return json({ layouts: await listReportLayouts(env.DB, session.user.id) });
    case "/api/reports":
      return json({ reports: await listReports(env.DB, session.user.id), columns: REPORT_COLUMNS });
    case "/api/tokens":
      return json({ tokens: await listTokens(env.DB, session.user.id), scopes: SCOPES, expiryDays: EXPIRY_DAYS });
    case "/api/field-log": {
      const buoy = url.searchParams.get("buoy");
      if (buoy !== null && !/^[1-9]\d{0,4}$/.test(buoy)) return apiError("Name a buoy: ?buoy=1", 400);
      return json({ entries: await listFieldLog(env.DB, buoy === null ? null : Number(buoy)) });
    }
    case "/api/readings": {
      const buoyId = Number(url.searchParams.get("buoy"));
      const query = readingsQuery(url.searchParams);
      if (!Number.isInteger(buoyId) || buoyId < 1) return apiError("Name a buoy: ?buoy=1", 400);
      if (query.error) return apiError(query.error, 400);
      return json({ readings: await listReadings(env.DB, buoyId, query) });
    }
    default:
      return apiError("not found", 404);
  }
}

/** [pattern, action needed, handler(db, body, match, actor, env, session) → { error?, ...reply }] */
const WRITES = [
  [/^\/api\/fleet\/buoys\/(\d{1,5})\/tx-count$/, "settings.write", (db, b, m, a) => requestTxCount(db, a, m[1], b.tx_count)],
  [/^\/api\/fleet\/buoys\/(\d{1,5})\/label$/, "settings.write", (db, b, m, a) => renameBuoy(db, a, m[1], b.label)],
  [/^\/api\/settings\/buoys\/(\d{1,5})$/, "settings.write", (db, b, m, a) => requestSettings(db, a, m[1], b.settings)],
  [/^\/api\/settings\/buoys\/(\d{1,5})\/defaults$/, "settings.write", (db, b, m, a) => restoreDefaults(db, a, m[1])],
  [/^\/api\/settings\/buoys\/(\d{1,5})\/mmm$/, "settings.write", (db, b, m, a) => setMmm(db, a, m[1], b)],
  [/^\/api\/fleet\/buoys\/(\d{1,5})\/command-station$/, "devices.write", (db, b, m, a) => setCommandStation(db, a, m[1], b.device_id)],
  [/^\/api\/fleet\/buoys$/, "buoys.add", (db, b, m, a) => addBuoy(db, a, b.buoy_id, String(b.label || "").trim())],
  [/^\/api\/fleet\/buoys\/(\d{1,5})\/disconnect$/, "buoys.add", (db, b, m, a) => disconnectBuoy(db, a, m[1])],
  [/^\/api\/fleet\/buoys\/(\d{1,5})\/delete$/, "buoys.add", async (db, b, m, a, env) => {
    const photos = await buoyPhotoKeys(db, m[1]);
    const result = await deleteBuoy(db, a, m[1]);
    if (!result.error) await guardedDelete(env, photos);
    return result;
  }],
  [CARD_IMPORT, "card.import", (db, b, m, a) => importCard(db, a, m[1], b)],
  [/^\/api\/field-log\/buoys\/(\d{1,5})$/, "fieldlog.write", (db, b, m, a) => addFieldLogEntry(db, a, m[1], b)],
  [/^\/api\/field-log\/photos\/([\w-]{1,64})\/delete$/, "fieldlog.write", (db, b, m, a, env) => deleteFieldLogPhoto(env, a, m[1])],
  [/^\/api\/field-log\/([\w-]{1,64})\/delete$/, "fieldlog.write", (db, b, m, a, env) => deleteFieldLogEntry(env, a, m[1])],
  [/^\/api\/field-log\/([\w-]{1,64})$/, "fieldlog.write", (db, b, m, a) => editFieldLogEntry(db, a, m[1], b)],
  [/^\/api\/team\/invites$/, "invites.write", async (db, b, m, a, env) => {
    const result = await createInvite(db, a, String(b.email || "").trim(), b.role);
    if (result.error) return result;
    const url = link(env, "invite", result.token);
    const sent = await sendLinkEmail(env, a, { kind: "invite", to: result.email, link: url, role: result.role, expiresAt: result.expiresAt });
    return { link: url, email: result.email, delivery: sent.status };
  }],
  [/^\/api\/team\/invites\/([\w-]{1,64})\/revoke$/, "invites.write", (db, b, m, a) => revokeInvite(db, a, m[1])],
  [/^\/api\/team\/users\/([\w-]{1,64})\/role$/, "users.role", (db, b, m, a) => setRole(db, a, m[1], b.role)],
  [/^\/api\/team\/users\/([\w-]{1,64})\/reset$/, "users.reset", async (db, b, m, a, env) => {
    const result = await createResetLink(db, a, m[1]);
    if (result.error) return result;
    const url = link(env, "reset", result.token);
    const sent = await sendLinkEmail(env, a, { kind: "reset", to: result.email, link: url, expiresAt: result.expiresAt });
    return { link: url, email: result.email, delivery: sent.status };
  }],
  [/^\/api\/team\/users\/([\w-]{1,64})\/(disable|enable)$/, "users.disable", (db, b, m, a) => setDisabled(db, a, m[1], m[2] === "disable")],
  [/^\/api\/team\/users\/([\w-]{1,64})\/two-factor\/off$/, "users.two_factor", (db, b, m, a, env, session) => turnOffFor(env, session, a, m[1])],
  [/^\/api\/alerts\/switch$/, "alerts.write", (db, b, m, a) => setAlertsEnabled(db, a, b.enabled === true)],
  [/^\/api\/alerts\/delivery$/, "alerts.write", (db, b, m, a) => setDelivery(db, a, b)],
  [/^\/api\/alerts\/rules$/, "alerts.write", (db, b, m, a) => createRule(db, a, b)],
  [/^\/api\/alerts\/rules\/([\w-]{1,64})\/delete$/, "alerts.write", (db, b, m, a) => deleteRule(db, a, m[1])],
  [/^\/api\/alerts\/rules\/([\w-]{1,64})$/, "alerts.write", (db, b, m, a) => updateRule(db, a, m[1], b)],
  [/^\/api\/alerts\/test$/, "alerts.write", async (db, b, m, a, env) => ({ delivery: (await sendTestEmail(env, a)).status })],
  [/^\/api\/dashboards$/, "dashboards.write", (db, b, m, a) => createDashboard(db, a, b)],
  [/^\/api\/dashboards\/([\w-]{1,64})\/delete$/, "dashboards.write", (db, b, m, a) => deleteDashboard(db, a, m[1])],
  [/^\/api\/dashboards\/([\w-]{1,64})$/, "dashboards.write", (db, b, m, a) => saveDashboard(db, a, m[1], b.bays)],
  [/^\/api\/report-layouts$/, "reports.write", (db, b, m, a) => createReportLayout(db, a, b)],
  [/^\/api\/report-layouts\/([\w-]{1,64})\/delete$/, "reports.write", (db, b, m, a) => deleteReportLayout(db, a, m[1])],
  [/^\/api\/report-layouts\/([\w-]{1,64})\/default$/, "reports.default", (db, b, m, a) => setDefaultTemplate(db, a, m[1], b.is_default === true)],
  [/^\/api\/report-layouts\/([\w-]{1,64})$/, "reports.write", (db, b, m, a) => saveReportLayout(db, a, m[1], b)],
  [/^\/api\/reports$/, "reports.write", (db, b, m, a, env) => createReport(env, a, b)],
  [/^\/api\/reports\/([\w-]{1,64})\/link$/, "reports.write", (db, b, m, a, env) => newLink(env, a, m[1])],
  [/^\/api\/tokens$/, "tokens.write", (db, b, m, a) => createToken(db, a, b)],
  [/^\/api\/tokens\/([\w-]{1,64})\/revoke$/, "tokens.write", (db, b, m, a) => revokeToken(db, a, m[1])],
  [/^\/api\/devices$/, "devices.write", (db, b, m, a) => createDevice(db, a, b.name)],
  [/^\/api\/devices\/([\w-]{1,64})\/revoke$/, "devices.write", (db, b, m, a) => revokeDevice(db, a, m[1])],
  [/^\/api\/devices\/([\w-]{1,64})\/delete$/, "devices.write", (db, b, m, a) => deleteDevice(db, a, m[1])],
  [/^\/api\/devices\/([\w-]{1,64})\/wifi-setup$/, "devices.write", (db, b, m, a) => requestWifiSetup(db, a, m[1])],
];

async function writes(request, env, path, session, body) {
  if (path === "/api/logout") {
    await destroySession(env.DB, session.sessionHash);
    const response = json({});
    response.headers.append("Set-Cookie", clearCookie(SESSION_COOKIE));
    return response;
  }
  if (path === "/api/account/sign-out-everywhere") {
    await destroyUserSessions(env.DB, session.user.id);
    const response = json({});
    response.headers.append("Set-Cookie", clearCookie(SESSION_COOKIE));
    return response;
  }
  if (path.startsWith("/api/account/")) return writeAccount(request, env, path, session, actorOf(session), body);
  for (const [pattern, action, handler] of WRITES) {
    const match = pattern.exec(path);
    if (!match) continue;
    if (!can(session.user, action)) return apiError("Your role can view this but not change it.", 403);
    const result = await handler(env.DB, body, match, actorOf(session), env, session);
    if (result.error) return apiError(result.error, result.status ?? 400);
    return json(result);
  }
  return apiError("not found", 404);
}

/** An alert email's off link: GET says what it would turn off, POST turns it off. No session: the
 * token is the proof. POST takes the page's JSON or a mail client's RFC 8058 one-click form post
 * ("List-Unsubscribe=One-Click", no Origin), so it is answered before the same-origin check. */
async function alertOff(request, env, token) {
  if (request.method === "GET") {
    const info = await offLinkInfo(env.DB, token);
    return info.error ? apiError(info.error, info.status) : json(info);
  }
  if (request.method !== "POST") return apiError("method not allowed", 405);
  const done = await useOffLink(env.DB, token);
  return done.error ? apiError(done.error, done.status) : json(done);
}

/** An image going up as its raw bytes: the same checks as a JSON write, then `keep(actor, bytes)`. */
async function imageUpload(request, env, session, { action, maxBytes, what }, keep) {
  if (request.method !== "POST") return apiError("method not allowed", 405);
  if (!sameOrigin(request, env.APP_URL)) return apiError("Requests must come from the console itself.", 403);
  if (!constantTimeEqual(request.headers.get("X-CSRF-Token") || "", session.csrf)) return apiError("This page is out of date. Reload it and try again.", 403);
  if (!can(session.user, action)) return apiError("Your role can view this but not change it.", 403);
  if (Number(request.headers.get("Content-Length") || 0) > maxBytes) return apiError(`${what} are at most 1 MB. Make it smaller and try again.`, 413);
  const result = await keep(actorOf(session), await request.arrayBuffer());
  return result.error ? apiError(result.error, 400) : json({ id: result.id });
}

async function reportImage(request, env, id) {
  const session = await loadSession(env.DB, request);
  if (!session) return apiError("Sign in first.", 401);
  if (request.method === "GET" && id) return serveReportImage(env, id);
  if (id) return apiError("method not allowed", 405);
  return imageUpload(request, env, session, { action: "reports.write", maxBytes: MAX_IMAGE_BYTES, what: "Images" },
    (actor, bytes) => uploadReportImage(env, actor, bytes));
}

async function fieldLogPhoto(request, env, { photo, entry }) {
  const session = await loadSession(env.DB, request);
  if (!session) return apiError("Sign in first.", 401);
  if (photo) return request.method === "GET" ? serveFieldLogPhoto(env, photo) : apiError("method not allowed", 405);
  return imageUpload(request, env, session, { action: "fieldlog.write", maxBytes: MAX_PHOTO_BYTES, what: "Photos" },
    (actor, bytes) => addFieldLogPhoto(env, actor, entry, bytes));
}

export async function handleApi(request, env, path) {
  const off = /^\/api\/alerts\/off\/([\w-]{20,64})$/.exec(path);
  if (off) return alertOff(request, env, off[1]);
  // Fred reads its own, larger body (the open conversation) and streams its reply.
  if (path === "/api/assistant" || path.startsWith("/api/assistant/")) return handleAssistant(request, env, path);
  // Report images: a raw PNG or JPEG body up, the file itself down (not JSON).
  const image = /^\/api\/report-images(?:\/([\w-]{1,64}))?$/.exec(path);
  if (image) return reportImage(request, env, image[1]);
  // Field log photos work the same way: up to one entry, down by the photo's own id.
  const photo = /^\/api\/field-log\/(?:photos\/(?<photo>[\w-]{1,64})|(?<entry>[\w-]{1,64})\/photos)$/.exec(path);
  if (photo) return fieldLogPhoto(request, env, photo.groups);
  let body = {};
  if (request.method === "POST") {
    if (!sameOrigin(request, env.APP_URL)) return apiError("Requests must come from the console itself.", 403);
    body = await readJson(request, jsonLimit(path));
    if (body === null) return apiError(`Send a JSON object of at most ${Math.round(jsonLimit(path) / 1024)} KB.`, 415);
  } else if (request.method !== "GET") {
    return apiError("method not allowed", 405);
  }
  const open = await signedOut(request, env, path, body);
  if (open) return open;

  const session = await loadSession(env.DB, request);
  if (!session) return apiError("Sign in first.", 401);
  if (request.method === "GET") {
    const reply = await reads(env, path, session, new URL(request.url));
    if (!session.user.selfSignup || !reply.ok) return reply;
    return json(maskReply(await reply.json(), session.user.email));
  }
  if (!constantTimeEqual(request.headers.get("X-CSRF-Token") || "", session.csrf)) {
    return apiError("This page is out of date. Reload it and try again.", 403);
  }
  return writes(request, env, path, session, body);
}

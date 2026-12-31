/* Files that cross the console's own API as raw bytes instead of JSON: report images, field log
 * photos and firmware bundles. Each upload passes the same checks as a JSON write (api.js). */

import { constantTimeEqual } from "./crypto.js";
import { addFieldLogPhoto, MAX_PHOTO_BYTES, serveFieldLogPhoto } from "./field-log.js";
import { MAX_BUNDLE_BYTES, uploadFirmware } from "./firmware.js";
import { apiError, json, sameOrigin } from "./http.js";
import { MAX_IMAGE_BYTES, serveReportImage, uploadReportImage } from "./report-images.js";
import { can } from "./roles.js";
import { actorOf, loadSession } from "./sessions.js";

const REPORT_IMAGE = /^\/api\/report-images(?:\/([\w-]{1,64}))?$/;
/** A photo goes up to one entry, and down by its own id. */
const FIELD_LOG_PHOTO = /^\/api\/field-log\/(?:photos\/(?<photo>[\w-]{1,64})|(?<entry>[\w-]{1,64})\/photos)$/;
const FIRMWARE = /^\/api\/fleet\/buoys\/(\d{1,5})\/firmware$/;

/** What one path takes and serves: { get?, action, maxBytes, tooLarge, keep(actor, bytes) }. */
function routeFor(env, path) {
  const image = REPORT_IMAGE.exec(path);
  if (image) {
    if (image[1]) return { get: () => serveReportImage(env, image[1]) };
    return { action: "reports.write", maxBytes: MAX_IMAGE_BYTES, tooLarge: "Images are at most 1 MB. Make it smaller and try again.",
      keep: (actor, bytes) => uploadReportImage(env, actor, bytes) };
  }
  const photo = FIELD_LOG_PHOTO.exec(path)?.groups;
  if (photo?.photo) return { get: () => serveFieldLogPhoto(env, photo.photo) };
  if (photo) {
    return { action: "fieldlog.write", maxBytes: MAX_PHOTO_BYTES, tooLarge: "Photos are at most 1 MB. Make it smaller and try again.",
      keep: (actor, bytes) => addFieldLogPhoto(env, actor, photo.entry, bytes) };
  }
  const firmware = FIRMWARE.exec(path);
  if (!firmware) return null;
  return { action: "firmware.write", maxBytes: MAX_BUNDLE_BYTES, tooLarge: "That file is larger than the buoy's flash, so it is not a .scoutfw bundle.",
    keep: (actor, bytes) => uploadFirmware(env.DB, actor, firmware[1], new Uint8Array(bytes)) };
}

/** Answer a file route, or null when the path is not one. */
export async function handleFile(request, env, path) {
  const route = routeFor(env, path);
  if (!route) return null;
  const session = await loadSession(env.DB, request);
  if (!session) return apiError("Sign in first.", 401);
  if (route.get) return request.method === "GET" ? route.get() : apiError("method not allowed", 405);
  if (request.method !== "POST") return apiError("method not allowed", 405);
  if (!sameOrigin(request, env.APP_URL)) return apiError("Requests must come from the console itself.", 403);
  if (!constantTimeEqual(request.headers.get("X-CSRF-Token") || "", session.csrf)) return apiError("This page is out of date. Reload it and try again.", 403);
  if (!can(session.user, route.action)) return apiError("Your role can view this but not change it.", 403);
  if (Number(request.headers.get("Content-Length") || 0) > route.maxBytes) return apiError(route.tooLarge, 413);
  const result = await route.keep(actorOf(session), await request.arrayBuffer());
  return result.error ? apiError(result.error, result.status ?? 400) : json(result);
}

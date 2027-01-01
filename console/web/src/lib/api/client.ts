// The one module that talks to the console Worker. Same-origin fetches carry the session cookie;
// every write sends the session's CSRF token in X-CSRF-Token, which the Worker checks together
// with the Origin header. Errors come back as ApiError with the Worker's message.

import {
  ApiError,
  type AccountView,
  type AlertDelivery,
  type AlertRuleInput,
  type AlertsView,
  type EmailDelivery,
  type AuditEntry,
  type DeliveryChange,
  type FieldLogEntry,
  type FieldLogInput,
  type Device,
  type BuoySettings,
  type CardCounts,
  type FirmwareJob,
  type Fleet,
  type FredCard,
  type FredContext,
  type FredEvent,
  type FredMessage,
  type FredStatus,
  type HeatStressView,
  type Invite,
  type LinkIssued,
  type Provider,
  type Providers,
  type Reading,
  type ReportList,
  type ReportRequest,
  type RestReply,
  type Role,
  type Session,
  type SignInResult,
  type StorageReport,
  type Team,
  type TokenList,
  type TwoFactorSetup,
} from "./types";
import type { ApiSpec } from "@/lib/developer/spec";
import type { ReportDocument } from "@/lib/report/document";
import type { SavedLayout } from "@/lib/report/saved";
import type { BayConfig, SavedView } from "../dashboard/layout";

let csrfToken = "";

export function rememberCsrf(token: string): void {
  csrfToken = token;
}

async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (method === "POST") {
    headers["Content-Type"] = "application/json";
    headers["X-CSRF-Token"] = csrfToken;
  }
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers,
      credentials: "same-origin",
      body: method === "POST" ? JSON.stringify(body ?? {}) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the console. Check your connection and try again.");
  }
  const payload: unknown = await response.json().catch(() => ({}));
  const data = (payload && typeof payload === "object" ? payload : {}) as { ok?: boolean; error?: string };
  if (!response.ok || data.ok === false) {
    throw new ApiError(response.status, data.error ?? `The console answered ${response.status}.`);
  }
  return payload as T;
}

/** A file as its raw bytes: an image, or a firmware bundle. */
async function uploadFile<T>(path: string, file: Blob): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: "POST", body: file, credentials: "same-origin",
      headers: { Accept: "application/json", "Content-Type": file.type || "application/octet-stream", "X-CSRF-Token": csrfToken },
    });
  } catch {
    throw new ApiError(0, "Can't reach the console. Check your connection and try again.");
  }
  const payload = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!response.ok || !payload.ok) throw new ApiError(response.status, payload.error ?? `The console answered ${response.status}.`);
  return payload as T;
}

/** PNG or JPEG, at most 1 MB. */
const uploadImage = (path: string, image: Blob): Promise<{ id: string }> => uploadFile(path, image);

/** Where the console serves a report image. */
export const reportImageUrl = (id: string) => `/api/report-images/${encodeURIComponent(id)}`;

/** Where the console serves a field log photo. */
export const fieldLogPhotoUrl = (id: string) => `/api/field-log/photos/${encodeURIComponent(id)}`;

/** Each `event:`/`data:` block of a text/event-stream body, as it arrives. */
async function readEvents(body: ReadableStream<Uint8Array>, onEvent: (event: FredEvent) => void): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
    let cut = buffer.indexOf("\n\n");
    while (cut !== -1) {
      const block = buffer.slice(0, cut);
      buffer = buffer.slice(cut + 2);
      const event = /^event: (.*)$/m.exec(block)?.[1];
      const data = /^data: (.*)$/m.exec(block)?.[1];
      if (event && data) onEvent({ event, data: JSON.parse(data) } as FredEvent);
      cut = buffer.indexOf("\n\n");
    }
    if (done) return;
  }
}

/** Ask Fred: the open conversation goes up, the reply streams back through `onEvent`. */
async function askFred(messages: FredMessage[], context: FredContext, onEvent: (event: FredEvent) => void, signal?: AbortSignal): Promise<void> {
  let response: Response;
  try {
    response = await fetch("/api/assistant", {
      method: "POST",
      headers: { Accept: "text/event-stream", "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
      credentials: "same-origin",
      body: JSON.stringify({ messages, context }),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, "Can't reach the console. Check your connection and try again.");
  }
  if (!response.ok || !response.body) {
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(response.status, payload.error ?? `The console answered ${response.status}.`);
  }
  try {
    await readEvents(response.body, onEvent);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, "Fred's reply was cut off. Check your connection and ask again.");
  }
}

/** A REST read run with this person's session, for the Developer page's Run key. An error status is
 * an answer to show, not a failure, so only an unreachable console throws. */
async function tryRest(path: string): Promise<RestReply> {
  const started = performance.now();
  try {
    const response = await fetch(`/api/try/v1${path}`, { credentials: "same-origin" });
    return { status: response.status, body: await response.text(), ms: Math.round(performance.now() - started) };
  } catch {
    throw new ApiError(0, "Can't reach the console. Check your connection and try again.");
  }
}

export const api = {
  session: async (): Promise<Session> => {
    const session = await call<Session>("GET", "/api/session");
    rememberCsrf(session.csrf);
    return session;
  },
  providers: () => call<Providers>("GET", "/api/providers"),
  signIn: (email: string, password: string) => call<SignInResult>("POST", "/api/login", { email, password }),
  /** The second step, with two-factor on: an authenticator or recovery code. */
  signInCode: (code: string) => call<{ ok: true }>("POST", "/api/login/code", { code }),
  /** Email a 6-digit code to the address a guest typed; guestSignIn then proves it. */
  guestCode: (name: string, email: string) => call<{ ok: true }>("POST", "/api/guest/code", { name, email }),
  guestSignIn: (name: string, email: string, code: string) => call<{ ok: true }>("POST", "/api/guest", { name, email, code }),
  signOut: () => call<{ ok: true }>("POST", "/api/logout"),
  signOutEverywhere: () => call<{ ok: true }>("POST", "/api/account/sign-out-everywhere"),

  account: () => call<AccountView>("GET", "/api/account"),
  exportAccount: () => call<{ export: unknown }>("GET", "/api/account/export"),
  renameSelf: (name: string) => call<{ name: string }>("POST", "/api/account/name", { name }),
  /** Prove it is still you; changing sign-in methods is then allowed for 10 minutes. */
  confirmIdentity: (password: string, code?: string) => call<{ ok: true }>("POST", "/api/account/confirm", { password, code }),
  setUpTwoFactor: () => call<TwoFactorSetup>("POST", "/api/account/two-factor/setup"),
  /** The recovery codes in the reply are shown once. */
  turnOnTwoFactor: (code: string) => call<{ codes: string[] }>("POST", "/api/account/two-factor/on", { code }),
  turnOffTwoFactor: () => call<{ ok: true }>("POST", "/api/account/two-factor/off"),
  newRecoveryCodes: () => call<{ codes: string[] }>("POST", "/api/account/two-factor/codes"),
  changePassword: (password: string) => call<{ ok: true }>("POST", "/api/account/password", { password }),
  endSession: (id: string) => call<{ ok: true }>("POST", `/api/account/sessions/${encodeURIComponent(id)}/end`),
  endOtherSessions: () => call<{ ended: number }>("POST", "/api/account/sessions/end-others"),
  /** Where to send the browser to approve the connection. */
  connectProvider: (provider: Provider) => call<{ url: string }>("POST", `/api/account/${provider}/connect`),
  disconnectProvider: (provider: Provider) => call<{ ok: true }>("POST", `/api/account/${provider}/disconnect`),
  /** The one-time message left by a sign-in redirect. */
  flash: () => call<{ message: string | null }>("GET", "/api/flash"),

  invite: (token: string) => call<{ invite: Pick<Invite, "email" | "role"> }>("GET", `/api/invites/${encodeURIComponent(token)}`),
  acceptInvite: (token: string, name: string, password: string) =>
    call<SignInResult>("POST", `/api/invites/${encodeURIComponent(token)}/accept`, { name, password }),
  requestReset: (email: string) => call<{ ok: true; message: string }>("POST", "/api/resets", { email }),
  resetValid: (token: string) => call<{ ok: true }>("GET", `/api/resets/${encodeURIComponent(token)}`),
  resetPassword: (token: string, password: string) =>
    call<SignInResult>("POST", `/api/resets/${encodeURIComponent(token)}`, { password }),

  fleet: () => call<Fleet>("GET", "/api/fleet"),
  addBuoy: (buoyId: number, label: string) => call<{ ok: true; reconnected?: boolean }>("POST", "/api/fleet/buoys", { buoy_id: buoyId, label }),
  disconnectBuoy: (buoyId: number) => call<{ ok: true }>("POST", `/api/fleet/buoys/${buoyId}/disconnect`),
  deleteBuoy: (buoyId: number) => call<{ ok: true }>("POST", `/api/fleet/buoys/${buoyId}/delete`),
  settings: () => call<BuoySettings>("GET", "/api/settings"),
  renameBuoy: (buoyId: number, label: string) => call<{ ok: true }>("POST", `/api/fleet/buoys/${buoyId}/label`, { label }),
  requestSettings: (buoyId: number, settings: Record<string, number | null>) =>
    call<{ ok: true }>("POST", `/api/settings/buoys/${buoyId}`, { settings }),
  restoreDefaults: (buoyId: number) => call<{ ok: true }>("POST", `/api/settings/buoys/${buoyId}/defaults`, {}),
  heatStress: () => call<HeatStressView>("GET", "/api/heat-stress"),
  /** Look the MMM up from NOAA CRW for a position, set it by hand, or clear it (mmm_c: null). */
  setMmm: (buoyId: number, body: { lookup: true; latitude: number; longitude: number } | { mmm_c: number | null; latitude?: number | null; longitude?: number | null }) =>
    call<{ ok: true }>("POST", `/api/settings/buoys/${buoyId}/mmm`, body),

  team: () => call<Team>("GET", "/api/team"),
  createInvite: (email: string, role: Role) => call<LinkIssued>("POST", "/api/team/invites", { email, role }),
  revokeInvite: (id: string) => call<{ ok: true }>("POST", `/api/team/invites/${encodeURIComponent(id)}/revoke`),
  readings: (buoyId: number, limit = 50) => call<{ readings: Reading[] }>("GET", `/api/readings?buoy=${buoyId}&limit=${limit}`),
  /** One page of a buoy's readings between two UTC times, newest first (the Readings explorer). */
  readingsPage: (buoyId: number, from: string, to: string, limit: number) =>
    call<{ readings: Reading[] }>("GET", `/api/readings?buoy=${buoyId}&from=${from}&to=${to}&limit=${limit}`),
  dashboards: () => call<{ dashboards: SavedView[] }>("GET", "/api/dashboards"),
  createDashboard: (name: string, shared: boolean, bays: BayConfig[]) => call<{ id: string }>("POST", "/api/dashboards", { name, shared, bays }),
  saveDashboard: (id: string, bays: BayConfig[]) => call<{ ok: true }>("POST", `/api/dashboards/${encodeURIComponent(id)}`, { bays }),
  deleteDashboard: (id: string) => call<{ ok: true }>("POST", `/api/dashboards/${encodeURIComponent(id)}/delete`),
  reports: () => call<ReportList>("GET", "/api/reports"),
  uploadReportImage: (file: Blob) => uploadImage("/api/report-images", file),
  reportLayouts: () => call<{ layouts: SavedLayout[] }>("GET", "/api/report-layouts"),
  createReportLayout: (body: { kind: SavedLayout["kind"]; name: string; shared: boolean; doc: ReportDocument }) =>
    call<{ id: string }>("POST", "/api/report-layouts", body),
  saveReportLayout: (id: string, body: { name?: string; shared?: boolean; doc?: ReportDocument }) =>
    call<{ ok: true }>("POST", `/api/report-layouts/${encodeURIComponent(id)}`, body),
  deleteReportLayout: (id: string) => call<{ ok: true }>("POST", `/api/report-layouts/${encodeURIComponent(id)}/delete`),
  setDefaultTemplate: (id: string, isDefault: boolean) =>
    call<{ ok: true }>("POST", `/api/report-layouts/${encodeURIComponent(id)}/default`, { is_default: isDefault }),
  createReport: (request: ReportRequest) => call<{ id: string; link: string; rows: number }>("POST", "/api/reports", request),
  reportLink: (id: string) => call<{ link: string }>("POST", `/api/reports/${encodeURIComponent(id)}/link`),
  readingsBetween: (buoyId: number, from: string, to: string) =>
    call<{ readings: Reading[] }>("GET", `/api/readings?buoy=${buoyId}&from=${from}&to=${to}&limit=1000`),
  storage: () => call<StorageReport>("GET", "/api/storage"),
  tokens: () => call<TokenList>("GET", "/api/tokens"),
  createToken: (name: string, scopes: string[], days: number) =>
    call<{ token: string; id: string }>("POST", "/api/tokens", { name, scopes, days }),
  /** The same name, scopes and lifetime under a new secret; the old one stops at once. */
  replaceToken: (id: string) => call<{ token: string; id: string; name: string }>("POST", `/api/tokens/${encodeURIComponent(id)}/replace`),
  tryRest,
  openapi: () => call<ApiSpec>("GET", "/api/v1/openapi.json"),
  revokeToken: (id: string) => call<{ ok: true }>("POST", `/api/tokens/${encodeURIComponent(id)}/revoke`),
  setCommandStation: (buoyId: number, deviceId: string | null) =>
    call<{ ok: true }>("POST", `/api/fleet/buoys/${buoyId}/command-station`, { device_id: deviceId }),
  setRole: (userId: string, role: Role) => call<{ ok: true }>("POST", `/api/team/users/${encodeURIComponent(userId)}/role`, { role }),
  resetLink: (userId: string) => call<LinkIssued>("POST", `/api/team/users/${encodeURIComponent(userId)}/reset`),
  /** For someone who lost their device: an admin turns their two-factor sign-in off. */
  turnOffTwoFactorFor: (userId: string) => call<{ ok: true }>("POST", `/api/team/users/${encodeURIComponent(userId)}/two-factor/off`),
  setDisabled: (userId: string, disabled: boolean) =>
    call<{ ok: true }>("POST", `/api/team/users/${encodeURIComponent(userId)}/${disabled ? "disable" : "enable"}`),

  devices: () => call<{ devices: Device[] }>("GET", "/api/devices"),
  createDevice: (name: string) => call<{ id: string; token: string; name: string }>("POST", "/api/devices", { name }),
  revokeDevice: (id: string) => call<{ ok: true }>("POST", `/api/devices/${encodeURIComponent(id)}/revoke`),
  requestWifiSetup: (id: string) => call<{ ok: true }>("POST", `/api/devices/${encodeURIComponent(id)}/wifi-setup`),
  deleteDevice: (id: string) => call<{ ok: true }>("POST", `/api/devices/${encodeURIComponent(id)}/delete`),

  /** One batch of a retrieved SD card's rows; with `preview` nothing is stored. */
  importCard: (buoyId: number, rows: readonly string[][], preview: boolean) =>
    call<CardCounts>("POST", `/api/fleet/buoys/${buoyId}/card`, { rows, preview }),

  firmware: (buoyId: number) => call<{ jobs: FirmwareJob[] }>("GET", `/api/firmware?buoy=${buoyId}`),
  uploadFirmware: (buoyId: number, bundle: Blob) => uploadFile<{ job: FirmwareJob }>(`/api/fleet/buoys/${buoyId}/firmware`, bundle),
  cancelFirmware: (jobId: string) => call<{ ok: true }>("POST", `/api/firmware/${encodeURIComponent(jobId)}/cancel`),

  /** Work done on one buoy, or on every buoy. */
  fieldLog: (buoyId?: number) => call<{ entries: FieldLogEntry[] }>("GET", buoyId === undefined ? "/api/field-log" : `/api/field-log?buoy=${buoyId}`),
  addFieldLogEntry: (buoyId: number, entry: FieldLogInput) => call<{ id: string }>("POST", `/api/field-log/buoys/${buoyId}`, entry),
  editFieldLogEntry: (id: string, entry: FieldLogInput) => call<{ ok: true }>("POST", `/api/field-log/${encodeURIComponent(id)}`, entry),
  deleteFieldLogEntry: (id: string) => call<{ ok: true }>("POST", `/api/field-log/${encodeURIComponent(id)}/delete`),
  addFieldLogPhoto: (id: string, photo: Blob) => uploadImage(`/api/field-log/${encodeURIComponent(id)}/photos`, photo),
  deleteFieldLogPhoto: (id: string) => call<{ ok: true }>("POST", `/api/field-log/photos/${encodeURIComponent(id)}/delete`),

  audit: () => call<{ entries: AuditEntry[] }>("GET", "/api/audit"),

  alerts: () => call<AlertsView>("GET", "/api/alerts"),
  setAlertsEnabled: (enabled: boolean) => call<{ enabled: boolean }>("POST", "/api/alerts/switch", { enabled }),
  /** Team alerts for this person only. */
  setTeamAlerts: (enabled: boolean) => call<{ enabled: boolean }>("POST", "/api/alerts/team", { enabled }),
  setAlertDelivery: (change: DeliveryChange) => call<AlertDelivery>("POST", "/api/alerts/delivery", change),
  createAlertRule: (rule: AlertRuleInput & { team: boolean }) => call<{ id: string }>("POST", "/api/alerts/rules", rule),
  updateAlertRule: (id: string, rule: Partial<AlertRuleInput>) =>
    call<{ ok: true }>("POST", `/api/alerts/rules/${encodeURIComponent(id)}`, rule),
  deleteAlertRule: (id: string) => call<{ ok: true }>("POST", `/api/alerts/rules/${encodeURIComponent(id)}/delete`),
  testAlert: () => call<{ delivery: EmailDelivery }>("POST", "/api/alerts/test"),
  alertOffInfo: (token: string) => call<{ description: string; buoy_id: number | null; team: boolean }>("GET", `/api/alerts/off/${encodeURIComponent(token)}`),
  alertOff: (token: string) => call<{ description: string }>("POST", `/api/alerts/off/${encodeURIComponent(token)}`),

  fredStatus: () => call<FredStatus>("GET", "/api/assistant/status"),
  askFred,
  confirmFred: (id: FredCard["id"]) => call<{ message: string; link?: string }>("POST", "/api/assistant/confirm", { id }),
  declineFred: (id: FredCard["id"]) => call<{ ok: true }>("POST", "/api/assistant/decline", { id }),
};

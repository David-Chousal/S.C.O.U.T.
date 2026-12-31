// The console JSON API's shapes (console/worker/api.js). The Worker is the source of truth; these
// types mirror what it returns, and src/lib/api/client.ts is the only place that calls it.

export type Role = "admin" | "member" | "guest";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  hasPassword: boolean;
  github: boolean;
  google: boolean;
  twoFactor?: boolean;
  /** Signed in with just a name and an email: view only, other people's emails masked. */
  selfSignup: boolean;
}

export type Provider = "github" | "google";

export interface AccountSession {
  id: string;
  /** "Chrome on macOS", or "" for sessions from before devices were kept. */
  device: string;
  created_at: number;
  last_seen_at: number;
  current: boolean;
}

/** Settings → Account (worker/account.js). */
export interface AccountView {
  account: { name: string; email: string; role: Role; created_at: number; self_signup: boolean };
  methods: { password: boolean } & Record<Provider, { connected: boolean; available: boolean }>;
  /** `available`: this console has the key that protects the secrets (TWO_FACTOR_KEY). */
  two_factor: { on: boolean; available: boolean; enabled_at: number | null; codes_left: number };
  /** A sign-in or the current password in the last 10 minutes: sign-in methods may change. */
  confirmed: boolean;
  sessions: AccountSession[];
}

/** What an authenticator app needs: the QR code's address, and the same secret to type by hand. */
export interface TwoFactorSetup {
  url: string;
  secret: string;
}

/** The first step of signing in worked; with two-factor on, a code is still needed. */
export interface SignInResult {
  ok: true;
  needs_code?: boolean;
}

export interface Session {
  user: User;
  csrf: string;
}

/** confirmed | pending | rejected | unreported | default — shore/scout_shore/tx_schedule.py. */
export type CountState = "confirmed" | "pending" | "rejected" | "unreported" | "default";

export interface Buoy {
  buoy_id: number;
  label: string;
  tx_count_requested: number | null;
  requested_by: string | null;
  requested_at: number | null;
  tx_count_reported: number | null;
  cmd_rejected: number;
  reported_at: number | null;
  last_seen_at: number | null;
  clock_lost: number;
  /** The shore station an admin picked to answer this buoy; null = let the console choose. */
  command_device_id: string | null;
  /** The station that answers this buoy now, and why (worker/routing.js); null = none has heard it. */
  answering_station?: AnsweringStation | null;
  /** Battery voltage from the newest reading, as the row carries it; null before any reading. */
  battery_v?: string | null;
  /** Readings received in the last 7 days. */
  readings_7d?: number;
  /** Set when an admin disconnected it on Fleet: its packets are not stored until it is added again. */
  disconnected_at?: number | null;
  state: CountState;
  /** Remote settings (worker/buoy-settings.js): each one's requested value, null = default. */
  settings_requested: Record<string, number | null>;
  /** The snapshot the buoy should run, in setting-ID order, and its digest. */
  settings_wanted: number[];
  settings_digest_wanted: string;
  /** From the newest v5 packet; null until one arrives. */
  settings_digest_reported: string | null;
  settings_state: CountState;
  /** Heat stress (SCO-314, ADR-0017): the buoy's position and site MMM, °C. Null until set. */
  latitude?: number | null;
  longitude?: number | null;
  mmm_c?: number | null;
  mmm_source?: MmmSource | null;
  mmm_cell_lat?: number | null;
  mmm_cell_lon?: number | null;
  mmm_set_by?: string | null;
  mmm_set_at?: number | null;
}

/** One remote setting, from the firmware's table (buoy-config.json "remote"). */
export interface RemoteSetting {
  id: number;
  key: string;
  label: string;
  unit: string;
  help: string;
  default: number;
  /** Either a list of allowed values, or min..max in steps of step. */
  choices?: number[];
  min?: number;
  max?: number;
  step?: number;
}

export interface LifeRow {
  scenario: "best" | "pessimistic";
  tx_per_day: number;
  cells: number;
  mah_per_day: number;
  days: number;
  months: number;
}

/** console/worker/battery-life.json, exported from analytics/telemetry/battery_life.py. */
export interface Estimates {
  estimate: true;
  source: string;
  allowed_tx_counts: number[];
  without_listen_window: LifeRow[];
  with_listen_window: LifeRow[];
}

export interface Fleet {
  buoys: Buoy[];
  estimates: Estimates;
  slotLabels: Record<string, string>;
}

/** One firmware setting, from console/worker/buoy-config.json (scripts/export_buoy_config.py). */
export interface FirmwareSetting {
  key: string;
  label: string;
  value: string;
  /** What the setting does, in a sentence or two. */
  description: string;
  /** "radio": per buoy, from its controls on Settings → Buoys. "firmware": only by a firmware update. */
  change: "radio" | "firmware";
}

export interface BuoySettings {
  buoys: Buoy[];
  /** slotsSod: the three transmit slots at slot phase 0, seconds after midnight UTC. */
  firmware: { source: string; settings: FirmwareSetting[]; remote: RemoteSetting[]; tierGapMv: number; slotsSod: number[] };
  /** Battery life by transmit count, for the confirmation before a count changes. */
  estimates: Estimates;
}

export interface Member {
  id: string;
  email: string;
  name: string;
  role: Role;
  disabled: number;
  created_at: number;
  has_password: number;
  has_github: number;
  has_google: number;
  self_signup: number;
  /** Sent to admins only. */
  has_two_factor?: number;
  /** Their newest sign-in or audited change; null if neither (TM1). */
  last_active_at?: number | null;
}

export interface Invite {
  id: string;
  email: string;
  role: Role;
  created_at: number;
  expires_at: number;
}

/** Whether the console emailed an invite or reset link (SCO-300). Anything but "sent" means the
 * admin sends the link by hand. */
export type EmailDelivery = "sent" | "failed" | "not_configured" | "rate_limited";

export interface LinkIssued {
  link: string;
  email: string;
  delivery: EmailDelivery;
}

export interface Team {
  members: Member[];
  invites: Invite[];
}

export interface Device {
  id: string;
  name: string;
  created_at: number;
  revoked_at: number | null;
  last_seen_at: number | null;
  /** When an admin last asked it to open its WiFi setup network (ms), or null. */
  wifi_setup_requested_at: number | null;
  /** The buoys it pushed readings from in the last 24 h (SCO-290). */
  heard: HeardBuoy[];
}

export type RouteReason = "picked" | "only_station" | "heard_most";

export interface AnsweringStation {
  device_id: string;
  name: string;
  reason: RouteReason;
}

export interface HeardBuoy {
  buoy_id: number;
  packets: number;
  last_heard_at: number;
}

export interface AuditEntry {
  id: number;
  at: number;
  actor_label: string;
  /** The person's current name, when they have one; Activity prefers it to the kept label (DV2). */
  actor_name?: string | null;
  /** The person's role now; null for a device or someone removed. */
  actor_role?: Role | null;
  action: string;
  target: string;
  before_json: string | null;
  after_json: string | null;
}

export type FieldLogKind = "deployed" | "retrieved" | "inspected" | "cleaned" | "sd_swapped" | "sensor_replaced"
  | "reference_reading" | "anchor_moved" | "other";

/** What a person writes: the kind of work, when it was done (Unix ms) and a note. */
export interface FieldLogInput {
  kind: FieldLogKind;
  happened_at: number;
  note: string;
}

/** Work someone did on a buoy (worker/field-log.js). */
export interface FieldLogEntry extends FieldLogInput {
  id: string;
  buoy_id: number;
  created_at: number;
  updated_at: number;
  author: string;
  /** Photo ids, oldest first. */
  photos: string[];
}

export interface Providers {
  github: boolean;
  google: boolean;
}

/** A failed call: the HTTP status and the Worker's plain-language message. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** One stored reading: the schema row the shore station sent (shore/scout_shore/schema.py). */
export type Reading = Record<string, string>;

/** Something wrong right now, for the whole team (worker/problems.js). It clears by itself. */
export interface Problem {
  key: string;
  kind: "silent" | "flag" | "station";
  /** The firmware flag or device fault, when kind is "flag". */
  flag: string | null;
  buoy_id: number | null;
  /** The buoy's label or the station's name. */
  name: string;
  since: number;
  /** Who said "I'm on it". */
  claim: { name: string; mine: boolean; at: number } | null;
}

export type FirmwareState = "pending" | "staged" | "offering" | "transferring" | "trial" | "confirmed" | "rolled_back" | "rejected" | "canceled";

/** One firmware bundle on its way to a buoy (worker/firmware.js). */
export interface FirmwareJob {
  id: string;
  buoy_id: number;
  version: string;
  size: number;
  sha256: string;
  state: FirmwareState;
  detail: string | null;
  uploaded_by: string;
  uploaded_at: number;
  updated_at: number;
}

/** What a batch of SD card rows changed, or would change (worker/card-import.js). */
export interface CardCounts {
  /** Readings the radio never delivered. */
  added: number;
  /** Readings already here that gained values from the card. */
  completed: number;
  unchanged: number;
  /** Rows refused as unreadable. */
  skipped: number;
}

export interface ApiToken {
  id: string;
  name: string;
  /** Space-separated: read:telemetry, write:settings, write:firmware. */
  scopes: string;
  created_at: number;
  /** null: never expires. */
  expires_at: number | null;
  last_used_at: number | null;
  revoked_at: number | null;
}

export interface TokenList {
  tokens: ApiToken[];
  scopes: string[];
  /** 0 means never expires. */
  expiryDays: number[];
}

export interface StorageReport {
  usage: { month: string; writes: number; reads: number; storedBytes: number; objects: number };
  budget: { writesPerMonth: number; readsPerMonth: number; storedBytes: number; maxObjectBytes: number };
  lastBackup: { key: string; bytes: number } | null;
  bound: boolean;
  /** Fred's use today (UTC), across everyone; counts only. */
  assistant?: { day: string; questions: number; model_calls: number; tokens_in: number; tokens_out: number; fallbacks: number; people: number };
}

export interface ReportRequest {
  buoys: number[];
  /** UTC, like 2026-10-30T00:00:00Z. */
  from: string;
  to: string;
  columns: string[];
}

export interface ReportItem {
  id: string;
  params: ReportRequest;
  rows: number;
  bytes: number;
  created_at: number;
  link_expires_at: number;
  /** When R2 deletes the file. */
  expires_at: number;
}

export interface ReportList {
  reports: ReportItem[];
  columns: string[];
}

/** Fred, the console's assistant (console/worker/assistant/route.js). */
export interface FredMessage {
  role: "user" | "assistant";
  text: string;
}

export interface FredContext {
  page?: string;
  tab?: string;
  buoy?: number;
}

export interface FredStatus {
  enabled: boolean;
  used: number;
  cap: number;
}

/** A change Fred proposed; it runs only on Confirm, within 10 minutes. */
export interface FredCard {
  id: string;
  kind: string;
  title: string;
  details: [string, string][];
  expiresAt: number;
}

/** One server-sent event from POST /api/assistant. */
export type FredEvent =
  | { event: "text"; data: { delta: string } }
  | { event: "tool"; data: { name: string; label: string } }
  | { event: "action"; data: FredCard }
  | { event: "notice"; data: { message: string } }
  | { event: "reset"; data: Record<string, never> }
  | { event: "done"; data: { provider: string; used: number; cap: number } }
  | { event: "error"; data: { message: string } };

export type AlertKind = "threshold" | "flag" | "silence" | "bleaching" | "station";

/** One alert rule as the Notifications tab edits it (worker/alerts/catalog.js validRule). */
export interface AlertRuleInput {
  buoy_id: number | null;
  kind: AlertKind;
  metric: string | null;
  op: "above" | "below" | null;
  value: number | null;
  remind_hours: number | null;
  enabled?: boolean;
}

export interface AlertRule extends AlertRuleInput {
  id: string;
  enabled: boolean;
  description: string;
  firing: boolean;
  /** The buoys, or for a station rule the stations, it is firing on now, and since when. */
  firing_on: { buoy_id?: number; station?: string; since: number | null }[];
}

export interface AlertHistoryItem {
  id: number;
  rule_id: string | null;
  buoy_id: number | null;
  at: number;
  kind: "alert" | "reminder" | "test";
  summary: string;
  /** "held": it fired during a pause or quiet hours. */
  status: EmailDelivery | "held";
  reason: string | null;
}

export interface AlertPreset {
  id: string;
  label: string;
  kind: AlertKind;
  metric: string | null;
  op: "above" | "below" | null;
  value: number | null;
  source: string;
}

/** When this person's alert emails may go out (worker/alerts/delivery.js). */
export interface AlertDelivery {
  paused_until: number | null;
  /** Whole hours in `zone`; may cross midnight. */
  quiet: { start: number; end: number; zone: string } | null;
  weekly_summary: boolean;
}

export interface DeliveryChange {
  pause_hours?: number;
  quiet?: AlertDelivery["quiet"];
  weekly_summary?: boolean;
}

export interface AlertsView {
  enabled: boolean;
  email: string;
  delivery: AlertDelivery;
  rules: AlertRule[];
  history: AlertHistoryItem[];
  caps: { person: number; total: number; sentToday: number; cappedToday: number };
  metrics: { key: string; label: string; unit: string }[];
  flags: { key: string; label: string }[];
  /** CRW alert levels a bleaching rule can trigger at, by index (1 Watch … 7 Alert Level 5). */
  bleachingLevels: { value: number; label: string }[];
  presets: AlertPreset[];
}

export type MmmSource = "noaa_crw_5km" | "manual";

/** CRW's alert scale, least to most severe (worker/heat-stress.js ALERT_LEVELS). */
export const ALERT_LEVELS = ["No Stress", "Bleaching Watch", "Bleaching Warning", "Alert Level 1", "Alert Level 2",
  "Alert Level 3", "Alert Level 4", "Alert Level 5"] as const;
export type AlertLevel = (typeof ALERT_LEVELS)[number];

/** One calendar day of heat stress (worker/heat-stress.js assessThermalStress). */
export interface HeatStressDay {
  day: string;
  /** Daily mean of trusted readings, °C; null on a day with too few. */
  sst: number | null;
  hotspot: number | null;
  /** Degree Heating Weeks, °C-weeks. */
  dhw: number;
  alert: AlertLevel;
  level: number;
  window_coverage: number;
}

export interface BuoyHeatStress {
  buoy_id: number;
  label: string;
  mmm: { value_c: number; source: MmmSource; latitude: number | null; longitude: number | null; cell_latitude: number | null;
    cell_longitude: number | null; set_by: string | null; set_at: number | null } | null;
  threshold_c: number | null;
  samples_per_day?: number;
  current: (HeatStressDay & { days_old: number }) | null;
  /** The last 84 days, oldest first. */
  series: HeatStressDay[];
  summary: { peak_dhw: number; peak_dhw_day: string | null; peak_alert: AlertLevel; days: number; days_at_or_above_threshold: number } | null;
  note: string | null;
}

export interface HeatStressView {
  window_days: number;
  alert_levels: AlertLevel[];
  generated_at: string;
  buoys: BuoyHeatStress[];
}

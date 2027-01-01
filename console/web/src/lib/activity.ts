// The Activity page's words (audit 1, DV1 and section 6.3): every audited action as a past-tense
// sentence, sorted into kinds for the filter, and grouped by UTC day.

import type { AuditEntry } from "./api/types";
import { targetLabel } from "./audit-format";

export type ActivityKind = "buoys" | "stations" | "team" | "reports" | "settings" | "signins" | "other";

export const KIND_LABEL: Record<ActivityKind, string> = {
  buoys: "Buoys", stations: "Stations", team: "Team", reports: "Reports and dashboards",
  settings: "Alerts, tokens and firmware", signins: "Sign-ins", other: "Other",
};

/** "{target}" is replaced by the entry's target. */
const VERBS: Record<string, string> = {
  "buoy.add": "added {target}",
  "buoy.rename": "renamed {target}",
  "buoy.settings": "changed the settings of {target}",
  "buoy.tx_count": "changed how many packets {target} sends a day",
  "buoy.mmm": "set the MMM of {target}",
  "buoy.command_station": "picked the answering station for {target}",
  "buoy.disconnect": "disconnected {target}",
  "buoy.reconnect": "reconnected {target}",
  "buoy.delete": "deleted {target}",
  "buoy.log_add": "logged work on {target}",
  "buoy.log_edit": "changed a log entry for {target}",
  "buoy.log_delete": "deleted a log entry for {target}",
  "buoy.log_photo": "added photos to the log of {target}",
  "buoy.log_photo_delete": "removed a photo from the log of {target}",
  "buoy.card_import": "imported an SD card into {target}",
  "device.create": "made a station token for {target}",
  "device.revoke": "revoked the station token for {target}",
  "device.delete": "deleted the station {target}",
  "device.wifi_setup": "opened WiFi setup on {target}",
  "invite.create": "invited {target}",
  "invite.email": "emailed an invite to {target}",
  "invite.accept": "accepted an invite",
  "invite.revoke": "revoked the invite for {target}",
  "user.role": "changed the role of {target}",
  "user.disable": "removed {target} from the team",
  "user.enable": "re-enabled {target}",
  "user.reset_link": "made a reset link for {target}",
  "user.password_reset": "reset their password",
  "user.reset_request": "asked for a password reset link",
  "user.link": "linked a sign-in",
  "user.unlink": "disconnected a sign-in",
  "user.rename": "changed their name",
  "user.password_change": "changed their password",
  "user.password_set": "set a password",
  "user.two_factor_on": "turned on two-factor sign-in",
  "user.two_factor_off": "turned off two-factor sign-in",
  "user.two_factor_codes": "made new recovery codes",
  "user.two_factor_reset": "turned off two-factor sign-in for {target}",
  "user.recovery_code": "used a recovery code",
  "user.code_limit": "blocked too many wrong codes for {target}",
  "security.email": "was emailed about a sign-in change",
  "alert.delivery": "changed when their alerts are emailed",
  "summary.email": "was emailed the weekly summary",
  "user.bootstrap_admin": "became the first admin",
  "user.guest_signup": "signed in as a guest",
  "token.create": "made an API token",
  "token.replace": "replaced an API token",
  "token.revoke": "revoked an API token",
  "dashboard.create": "made the dashboard {target}",
  "dashboard.save": "saved the dashboard {target}",
  "dashboard.delete": "deleted the dashboard {target}",
  "report.create": "made a CSV report",
  "report_report.create": "saved the report {target}",
  "report_template.create": "saved the template {target}",
  "report_image.upload": "uploaded a report image",
  "firmware.upload": "uploaded firmware for {target}",
  "firmware.cancel": "canceled a firmware update for {target}",
  "firmware.confirmed": "confirmed new firmware on {target}",
  "firmware.rolled_back": "reported a firmware rollback on {target}",
  "firmware.rejected": "reported that {target} refused new firmware",
  "alert.email": "was emailed an alert",
  "alert.switch": "turned email alerts on or off",
  "alert.team.switch": "turned team alerts on or off for themselves",
  "alert.team.create": "added the team alert {target}",
  "alert.team.edit": "changed the team alert {target}",
  "alert.team.delete": "deleted the team alert {target}",
};

const KINDS: [RegExp, ActivityKind][] = [
  [/^user\.(guest_signup|link)$/, "signins"],
  [/^buoy\./, "buoys"],
  [/^device\./, "stations"],
  [/^(invite|user|security)\./, "team"],
  [/^(report|dashboard)/, "reports"],
  [/^(alert|summary|token|firmware)\./, "settings"],
];

export function kindOf(action: string): ActivityKind {
  return KINDS.find(([pattern]) => pattern.test(action))?.[1] ?? "other";
}

/** Who did it: the person's current name, else the label the row kept (an email or a device). */
export const who = (entry: AuditEntry): string => entry.actor_name || entry.actor_label;

/** "David renamed Buoy 1": never a raw action key, even for an action nobody mapped. */
export function sentence(entry: AuditEntry): string {
  const target = targetLabel(entry);
  const verb = VERBS[entry.action] ?? `changed ${entry.action.split(".")[0].replace(/_/g, " ")} {target}`;
  return `${who(entry)} ${verb.replace("{target}", target)}`.trim();
}

const DAY = 24 * 3600 * 1000;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayOf = (ms: number) => Math.floor(ms / DAY);

export function dayHeading(at: number, now: number): string {
  const back = dayOf(now) - dayOf(at);
  if (back === 0) return "Today";
  if (back === 1) return "Yesterday";
  const d = new Date(at);
  const year = d.getUTCFullYear() === new Date(now).getUTCFullYear() ? "" : ` ${d.getUTCFullYear()}`;
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${year}`;
}

export interface DayGroup { day: number; heading: string; entries: AuditEntry[] }

/** Newest first, one group per UTC day. */
export function groupByDay(entries: AuditEntry[], now: number): DayGroup[] {
  const groups: DayGroup[] = [];
  [...entries].sort((a, b) => b.at - a.at).forEach((entry) => {
    const day = dayOf(entry.at);
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.entries.push(entry);
    else groups.push({ day, heading: dayHeading(entry.at, now), entries: [entry] });
  });
  return groups;
}

/** The Person filter's choices: people with entries on screen (sign-ins only when shown), never
 * guests, sorted by name (2026-12-08). */
export function filterPeople(entries: readonly AuditEntry[], signIns: boolean): string[] {
  const shown = entries.filter((e) => e.actor_role !== "guest" && (signIns || kindOf(e.action) !== "signins"));
  return [...new Set(shown.map(who))].sort((a, b) => a.localeCompare(b));
}

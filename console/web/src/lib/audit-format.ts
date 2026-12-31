// The audit log in words: the Worker stores action codes and JSON snapshots (worker/audit.js);
// people read "Transmit count requested: nothing → 2", not {"requested":null} → {"requested":2}.

import type { AuditEntry } from "./api/types";
import { kindLabel } from "./field-log";

const ACTIONS: Record<string, string> = {
  "buoy.add": "Added buoy",
  "buoy.rename": "Renamed buoy",
  "buoy.tx_count": "Requested transmit count",
  "buoy.command_station": "Picked command station",
  "buoy.card_import": "Imported SD card",
  "problem.claim": "On a problem",
  "problem.release": "Let go of a problem",
  "firmware.upload": "Uploaded firmware",
  "firmware.cancel": "Canceled firmware",
  "firmware.confirmed": "Firmware confirmed",
  "firmware.rolled_back": "Firmware rolled back",
  "firmware.rejected": "Firmware refused",
  "device.create": "Created station token",
  "device.revoke": "Revoked station token",
  "device.delete": "Deleted station token",
  "device.wifi_setup": "Opened station WiFi setup",
  "invite.create": "Invited",
  "invite.accept": "Accepted invite",
  "invite.revoke": "Revoked invite",
  "user.role": "Changed role",
  "user.disable": "Removed from team",
  "user.enable": "Re-enabled",
  "user.reset_link": "Made reset link",
  "user.password_reset": "Reset password",
  "user.reset_request": "Asked for reset link",
  "reset.request": "Reset asked for unknown email",
  "user.link": "Linked sign-in",
  "user.unlink": "Disconnected sign-in",
  "user.rename": "Changed their name",
  "user.password_change": "Changed their password",
  "user.password_set": "Set a password",
  "user.two_factor_on": "Turned on two-factor",
  "user.two_factor_off": "Turned off two-factor",
  "user.two_factor_codes": "Made recovery codes",
  "user.two_factor_reset": "Turned off two-factor for",
  "user.recovery_code": "Used a recovery code",
  "user.code_limit": "Blocked wrong codes for",
  "user.bootstrap_admin": "First admin",
  "user.guest_signup": "Signed in as guest",
};

const FIELDS: Record<string, string> = {
  problem: "Problem",
  version: "Version",
  sha256: "SHA-256",
  detail: "Detail",
  state: "State",
  label: "Name",
  name: "Name",
  role: "Role",
  requested: "Requested",
  reported: "Reported",
  station: "Station",
  work: "Work",
  done: "Done",
  note: "Note",
};

export function actionLabel(action: string): string {
  return ACTIONS[action] ?? action;
}

/** buoy.rename stores the numeric buoy ID as its target; every other action stores a name. */
export function targetLabel(entry: Pick<AuditEntry, "action" | "target">): string {
  return entry.action === "buoy.rename" && /^\d+$/.test(entry.target) ? `Buoy ${entry.target}` : entry.target;
}

function parse(json: string | null): Record<string, unknown> {
  if (!json) return {};
  try {
    const value: unknown = JSON.parse(json);
    return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function show(value: unknown, key = ""): string {
  if (value === null || value === undefined || value === "") return "nothing";
  if (key === "work") return kindLabel(String(value));
  if (typeof value === "number" && !Number.isNaN(value)) return String(value);
  return typeof value === "string" ? value : JSON.stringify(value);
}

/** One "Field: before → after" per field that changed (or was set), in the order first seen. */
export function changeLines(entry: Pick<AuditEntry, "before_json" | "after_json">): string[] {
  const before = parse(entry.before_json);
  const after = parse(entry.after_json);
  const keys = [...new Set([...Object.keys(after), ...Object.keys(before)])];
  return keys
    .filter((key) => key in after)
    .filter((key) => !(key in before) || show(before[key]) !== show(after[key]))
    .map((key) => {
      const name = FIELDS[key] ?? key;
      return key in before ? `${name}: ${show(before[key], key)} → ${show(after[key], key)}` : `${name}: ${show(after[key], key)}`;
    });
}

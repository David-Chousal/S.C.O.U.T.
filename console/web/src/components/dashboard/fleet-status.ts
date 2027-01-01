import type { SignalState } from "@/components/status/signal-meter";
import { agoWords, proseTime as proseTimeUtc } from "@/lib/format";

export interface StatusInput { id: number; label: string; state: SignalState; heard: number | null }
export interface FleetStatus {
  tone: "ok" | "caution" | "failed";
  headline: string;
  detail: string;
  action?: { label: string; href: string };
}

const buoys = (n: number) => `${n} buoy${n === 1 ? "" : "s"}`;

function lastHeardLine(row: StatusInput, now: number, proseTime: (ms: number) => string): string {
  return row.heard === null ? `${row.label} has never been heard.` : `${row.label} last heard ${agoWords(row.heard, now)} (${proseTime(row.heard)}).`;
}

/** The one sentence the Dashboard leads with (audit 1, D1 and section 6.1): the worst state first,
 * the buoy that caused it, and where to go. Disconnected buoys are left out. `proseTime` writes the time in the zone the reader chose. */
export function fleetStatus(rows: StatusInput[], now: number, proseTime: (ms: number) => string = proseTimeUtc): FleetStatus {
  const watched = rows.filter((r) => r.state !== "off");
  const silent = watched.filter((r) => r.state === "failed").sort((a, b) => (a.heard ?? 0) - (b.heard ?? 0));
  const late = watched.filter((r) => r.state === "stale").sort((a, b) => (a.heard ?? 0) - (b.heard ?? 0));
  const worst = silent[0] ?? late[0];
  if (!worst) return { tone: "ok", headline: `All ${buoys(watched.length)} live`, detail: "Every buoy has sent its packets on schedule." };
  return {
    tone: silent.length ? "failed" : "caution",
    headline: silent.length ? `${buoys(silent.length)} silent` : `${buoys(late.length)} late`,
    detail: lastHeardLine(worst, now, proseTime),
    action: { label: `Open ${worst.label}`, href: `/fleet/?buoy=${worst.id}` },
  };
}

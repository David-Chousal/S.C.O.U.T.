// Shared formatting: every time is UTC (the buoy and the shore keep UTC), every estimate says so.

import type { Buoy, CountState, Estimates, LifeRow } from "./api/types";

export function utc(ms: number | null | undefined): string {
  if (!ms) return "—";
  return `${new Date(ms).toISOString().replace("T", " ").slice(0, 16)} UTC`;
}

/** A time in this browser's zone, labelled with the zone so it is never mistaken for UTC. */
export function local(ms: number | null | undefined, timeZone?: string): string {
  if (!ms) return "—";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    hourCycle: "h23", timeZoneName: "short",
  }).formatToParts(new Date(ms));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")} ${get("timeZoneName")}`;
}

/** How long ago, for freshness at a glance ("12 min ago"); the full time goes in a title beside it. */
export function ago(ms: number | null | undefined, now: number = Date.now()): string {
  if (!ms) return "—";
  const minutes = Math.floor((now - ms) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} d ago`;
}

/** When a buoy was last heard from. A buoy whose clock lost power stamps its rows with a time
 * it cannot vouch for, so its own timestamp is not shown; when the row arrived is. */
export function lastHeard(buoy: Pick<Buoy, "clock_lost" | "reported_at" | "last_seen_at">): number | null {
  return buoy.clock_lost ? buoy.last_seen_at : buoy.reported_at;
}

/** The words before lastHeard's time, which the page shows as "… 12 min ago" (components/ui/ago.tsx). */
export function packetLabel(buoy: Pick<Buoy, "clock_lost">): string {
  return buoy.clock_lost ? "buoy clock lost · last heard" : "newest packet";
}

export function plural(count: number, word: string, many = `${word}s`): string {
  return `${count} ${count === 1 ? word : many}`;
}

export function lifeFor(estimates: Estimates, txPerDay: number, cells: number, listenWindow = false) {
  const rows = listenWindow ? estimates.with_listen_window : estimates.without_listen_window;
  const pick = (scenario: LifeRow["scenario"]) =>
    rows.find((row) => row.scenario === scenario && row.tx_per_day === txPerDay && row.cells === cells);
  return { best: pick("best"), pessimistic: pick("pessimistic") };
}

export function months(row: LifeRow | undefined): string {
  return row ? `${row.months.toFixed(1)} mo` : "—";
}

/** How a count state reads as a signal meter: bars plus a word, never colour alone. */
export const COUNT_SIGNAL: Record<CountState, { state: "ok" | "stale" | "failed" | "off"; lit: number; word: string; detail: string }> = {
  confirmed: { state: "ok", lit: 4, word: "Confirmed", detail: "The buoy reports the count you asked for." },
  default: { state: "ok", lit: 4, word: "Default", detail: "Nothing requested; the buoy runs its default 3 a day." },
  pending: { state: "stale", lit: 2, word: "Pending", detail: "Waiting for the buoy's next packet to report the new count." },
  unreported: { state: "stale", lit: 1, word: "Pending", detail: "The buoy has not reported a count yet." },
  rejected: { state: "failed", lit: 1, word: "Rejected", detail: "The buoy refused the last command (its packet carried CMD_REJECTED)." },
};

// Copy-guide formats (docs/engineering/console-copy-guide.md): one format per place.
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad2 = (n: number) => String(n).padStart(2, "0");

/** A time in a sentence: "Wed 18 Nov 2026, 21:03 UTC". Every date carries its year (2026-12-08). */
export function proseTime(ms: number): string {
  const d = new Date(ms);
  return `${WEEKDAYS[d.getUTCDay()]} ${dayMonth(ms)}, ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())} UTC`;
}

/** How long ago, in words for a sentence: "15 days ago", "3 hours ago", "just now". */
export function agoWords(ms: number, now: number = Date.now()): string {
  const seconds = Math.max(0, (now - ms) / 1000);
  const units: [number, string][] = [[86400, "day"], [3600, "hour"], [60, "minute"]];
  for (const [size, name] of units) {
    const n = Math.floor(seconds / size);
    if (n >= 1) return `${n} ${name}${n === 1 ? "" : "s"} ago`;
  }
  return "just now";
}

/** A time in a table cell, zone in the column header: "18 Nov 2026 21:03". */
export function tableTime(ms: number): string {
  const d = new Date(ms);
  return `${dayMonth(ms)} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
}

/** A date with no time: "18 Nov 2026". */
export function dayMonth(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** A hover readout: a table cell with the zone, "18 Nov 2026 21:03 UTC". */
export function hoverTime(ms: number): string {
  return `${tableTime(ms)} UTC`;
}

/** The same in this browser's zone (or a named one): "18 Nov 2026 13:03 PST". */
export function hoverTimeLocal(ms: number, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZoneName: "short",
  }).formatToParts(new Date(ms));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("day")} ${get("month")} ${get("year")} ${get("hour")}:${get("minute")} ${get("timeZoneName")}`;
}

/** A transmit schedule in the copy guide's words: "1 packet a day", "3 packets a day". */
export const packetsADay = (count: number): string => `${plural(count, "packet")} a day`;

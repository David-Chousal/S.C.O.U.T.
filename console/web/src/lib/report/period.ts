// A report whose title names a period ("Weekly field summary") but whose range covers another
// one gets a warning rather than a silent mismatch or a renamed report (decided 2026-12-08, P2-55).

import type { ReportRange } from "./variables";

const DAY_MS = 24 * 3600 * 1000;

/** The period a word in the title names, as the days it covers (low to high). */
const PERIODS: readonly { word: RegExp; name: string; days: [number, number] }[] = [
  { word: /\bdaily\b/i, name: "daily", days: [1, 1] },
  { word: /\bweekly\b/i, name: "weekly", days: [7, 7] },
  { word: /\bmonthly\b/i, name: "monthly", days: [28, 31] },
  { word: /\b(yearly|annual)\b/i, name: "yearly", days: [365, 366] },
];

const PRESET: Record<string, { days: number | null; phrase: string }> = {
  "24h": { days: 1, phrase: "the last 24 hours" }, "7d": { days: 7, phrase: "the last 7 days" },
  "30d": { days: 30, phrase: "the last 30 days" }, "90d": { days: 90, phrase: "the last 90 days" },
  "1y": { days: 365, phrase: "the last year" }, all: { days: null, phrase: "all history" },
};

/** How many days the range covers, and how to say it. */
function span(range: ReportRange): { days: number | null; phrase: string } {
  if (range.preset !== "custom") return PRESET[range.preset] ?? { days: null, phrase: "this range" };
  const days = Math.round((Date.parse(`${range.to}T00:00:00Z`) - Date.parse(`${range.from}T00:00:00Z`)) / DAY_MS) + 1;
  return Number.isFinite(days) ? { days, phrase: `${days} days` } : { days: null, phrase: "this range" };
}

/** A sentence when the title's period and the range disagree, else null. */
export function periodMismatch(title: string, range: ReportRange): string | null {
  const period = PERIODS.find((p) => p.word.test(title));
  if (!period) return null;
  const { days, phrase } = span(range);
  if (days !== null && days >= period.days[0] && days <= period.days[1]) return null;
  return `The title says ${period.name}, but this report covers ${phrase}.`;
}

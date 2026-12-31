// How finely the Dashboard's charts draw a range: every reading, or one mean per UTC day, week,
// month or year. Only the drawn lines change; statistics, QC and counts always use every reading.
// Remembered per browser like the range, and carried in the address (?scale=week).

import { GAP_MS } from "@/lib/chart/axes";
import type { Point } from "./metrics";
import type { QcResult } from "./qc";

export type TimeScale = "raw" | "day" | "week" | "month" | "year";

export const TIME_SCALES: readonly { value: TimeScale; label: string }[] = [
  { value: "raw", label: "Every reading" },
  { value: "day", label: "Daily" },
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

export const DEFAULT_SCALE: TimeScale = "raw";
export const STORAGE_KEY = "scout-console-dashboard-scale";
const DAY_MS = 24 * 3600 * 1000;
/** Roughly one bucket's length, for lifting the pen across a missing bucket. */
const BUCKET_MS: Record<Exclude<TimeScale, "raw">, number> = { day: DAY_MS, week: 7 * DAY_MS, month: 31 * DAY_MS, year: 366 * DAY_MS };

const isScale = (value: string | null): value is TimeScale => TIME_SCALES.some((s) => s.value === value);

/** The UTC bucket a time falls in: its day, its week (from Sunday, like the calendar), month or year. */
export function bucketKey(t: number, scale: Exclude<TimeScale, "raw">): number {
  const date = new Date(t);
  if (scale === "year") return Date.UTC(date.getUTCFullYear(), 0, 1);
  if (scale === "month") return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
  const day = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return scale === "day" ? day : day - date.getUTCDay() * DAY_MS;
}

/** One point per bucket, at the mean time and mean value of the points in it (so it stays inside
 * the range shown). Every reading passes through unchanged. */
export function bucketPoints(points: readonly Point[], scale: TimeScale): Point[] {
  if (scale === "raw") return [...points];
  const groups = new Map<number, Point[]>();
  for (const point of points) {
    const key = bucketKey(point.t, scale);
    groups.set(key, [...(groups.get(key) ?? []), point]);
  }
  const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
  return [...groups.values()].map((group) => ({ t: mean(group.map((p) => p.t)), v: mean(group.map((p) => p.v)) }));
}

/** A metric's analysis drawn at a scale: its points become bucket means of the readings that did
 * not fail QC, each flagged good. Its statistics, trend and QC counts still come from every reading. */
export function scaleAnalysis<A extends { points: Point[]; qc: QcResult }>(analysis: A, scale: TimeScale): A {
  if (scale === "raw") return analysis;
  const points = bucketPoints(analysis.points.filter((_, i) => analysis.qc.flags[i].code !== 4), scale);
  return { ...analysis, points, qc: { ...analysis.qc, flags: points.map(() => ({ code: 1 as const, tests: [] })) } };
}

/** The gap past which a line lifts its pen: a silent day for every reading, a missing bucket otherwise. */
export const gapFor = (scale: TimeScale): number => (scale === "raw" ? GAP_MS : 2 * BUCKET_MS[scale]);

export function loadScale(): TimeScale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isScale(saved) ? saved : DEFAULT_SCALE;
  } catch {
    return DEFAULT_SCALE;
  }
}

export function saveScale(scale: TimeScale): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, scale);
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
}

/** The scale named in the address (?scale=week), or null. */
export function scaleFromSearch(search: string): TimeScale | null {
  const wanted = new URLSearchParams(search).get("scale");
  return isScale(wanted) ? wanted : null;
}

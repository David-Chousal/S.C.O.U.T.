// Axis maths shared by every console chart and the PDF report (audit findings D3, D4, D6, S2,
// P2-54): round-number value ticks, day labels at UTC midnight, and the silence after the last
// reading. Pure functions, so the dashboard and the PDF cannot drift apart.

export interface Tick { value: number; label: string }
export interface TimePoint { t: number }
export interface Gap { from: number; to: number }

const HOUR_MS = 3600 * 1000;
const DAY_MS = 24 * HOUR_MS;
const MAX_TICKS = 6;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// A buoy transmits 1–3 times a day (SCO-198), so only silence past a day and a bit is a real gap.
export const GAP_MS = 26 * HOUR_MS;

function decimalsOf(step: number): number {
  for (let digits = 0; digits < 8; digits++) {
    const scaled = step * 10 ** digits;
    if (Math.abs(scaled - Math.round(scaled)) < 1e-9) return digits;
  }
  return 8;
}

function tickCount(lo: number, hi: number, step: number): number {
  return Math.ceil(hi / step - 1e-9) - Math.floor(lo / step + 1e-9) + 1;
}

/** Ticks on 1, 2, 2.5 or 5 × 10ⁿ that cover the range: at most six, the finest that fits. */
export function niceTicks([lo, hi]: [number, number]): Tick[] {
  if (hi === lo) {
    const pad = Math.abs(lo) * 0.01 || 1;
    return niceTicks([lo - pad, hi + pad]);
  }
  const [min, max] = lo < hi ? [lo, hi] : [hi, lo];
  let exponent = Math.floor(Math.log10(max - min)) - 2;
  let step = 0;
  while (step === 0) {
    step = [1, 2, 2.5, 5].map((m) => m * 10 ** exponent).find((s) => tickCount(min, max, s) <= MAX_TICKS) ?? 0;
    exponent += 1;
  }
  const digits = decimalsOf(step);
  const first = Math.floor(min / step + 1e-9);
  return Array.from({ length: tickCount(min, max, step) }, (_, i) => {
    const value = Number(((first + i) * step).toFixed(digits));
    return { value, label: value.toFixed(digits) };
  });
}

const dayLabel = (t: number) => { const d = new Date(t); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
const pad2 = (n: number) => String(n).padStart(2, "0");

function stepped(start: number, to: number, next: (t: number) => number): number[] {
  const out: number[] = [];
  for (let t = start; t <= to; t = next(t)) out.push(t);
  return out;
}

function hourTicks(from: number, to: number): Tick[] {
  const step = [1, 2, 3, 6, 12].find((h) => Math.floor((to - from) / (h * HOUR_MS)) + 1 <= MAX_TICKS) ?? 12;
  const start = Math.ceil(from / (step * HOUR_MS)) * step * HOUR_MS;
  return stepped(start, to, (t) => t + step * HOUR_MS).map((t) => {
    const hour = new Date(t).getUTCHours();
    return { value: t, label: hour === 0 ? dayLabel(t) : `${pad2(hour)}:00` };
  });
}

function dayTicks(from: number, to: number): Tick[] {
  const step = [1, 2, 3, 7, 14].find((d) => Math.floor((to - from) / (d * DAY_MS)) + 1 <= MAX_TICKS) ?? 14;
  const start = Math.ceil(from / DAY_MS) * DAY_MS;
  return stepped(start, to, (t) => t + step * DAY_MS).map((t) => ({ value: t, label: dayLabel(t) }));
}

function monthTicks(from: number, to: number): Tick[] {
  const firstOf = (t: number, add: number) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + add, 1); };
  const months = (to - from) / (30.44 * DAY_MS);
  const step = [1, 2, 3, 6, 12].find((m) => Math.floor(months / m) + 1 <= MAX_TICKS) ?? 12;
  const start = new Date(from).getUTCDate() === 1 && from % DAY_MS === 0 ? from : firstOf(from, 1);
  const starts = stepped(start, to, (t) => firstOf(t, step));
  const year = (t: number) => new Date(t).getUTCFullYear();
  const crossesYear = starts.length > 0 && year(starts[0]) !== year(starts[starts.length - 1]);
  // Across a year boundary, the first tick of each year carries the year ("Dec 2025", "Mar 2026").
  return starts.map((t, i) => {
    const month = MONTHS[new Date(t).getUTCMonth()];
    const firstOfYear = i === 0 || year(starts[i - 1]) !== year(t);
    return { value: t, label: crossesYear && firstOfYear ? `${month} ${year(t)}` : month };
  });
}

/** Time ticks on whole UTC hours, midnights or month starts, labelled "12:00", "18 Nov" or "Nov". */
export function timeTicks(from: number, to: number): Tick[] {
  const span = to - from;
  if (span <= 2 * DAY_MS) return hourTicks(from, to);
  return span <= 60 * DAY_MS ? dayTicks(from, to) : monthTicks(from, to);
}

/** The silence from the newest reading of any series to `to`, if it is longer than a missed day. */
export function lastGap(series: TimePoint[][], to: number): Gap | null {
  const newest = Math.max(...series.flatMap((points) => points.map((p) => p.t)), -Infinity);
  return Number.isFinite(newest) && to - newest > GAP_MS ? { from: newest, to } : null;
}

/** "No data since 18 Nov": the label drawn on a gap band. */
export function gapLabel(gap: Gap): string {
  return `No data since ${dayLabel(gap.from)}`;
}

/** Pads a value range by 8 % each side (or ±1 % when flat), for breathing room inside the axes. */
export function padded([lo, hi]: [number, number]): [number, number] {
  const pad = (hi - lo) * 0.08 || Math.abs(lo) * 0.01 || 1;
  return [lo - pad, hi + pad];
}

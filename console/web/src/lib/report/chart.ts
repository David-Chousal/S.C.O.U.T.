// Chart geometry for report blocks, computed once and drawn twice: as DOM SVG on screen and as
// react-pdf Svg in the file. Ticks, padding and the gap rule are the dashboard's (lib/chart/axes.ts).

import { GAP_MS, gapLabel, lastGap, niceTicks, padded, timeTicks } from "@/lib/chart/axes";
import { path } from "@/components/dashboard/trace-bay";
import { AXIS_HEX } from "./palette";

export interface ChartPoint { t: number; v: number }
export interface ChartSeriesInput { label: string; color: string; points: ChartPoint[] }
export interface ChartReference { value: number; label: string; color: string }

export interface ChartGeometry {
  width: number;
  height: number;
  /** The plot area inside the axes. */
  left: number;
  right: number;
  top: number;
  bottom: number;
  yTicks: { y: number; label: string }[];
  xTicks: { x: number; label: string }[];
  series: { label: string; color: string; d: string }[];
  /** Readings with no neighbour within the gap rule: a line cannot show them, so they are dots. */
  dots: { x: number; y: number; color: string }[];
  references: { y: number; label: string; color: string }[];
  /** Silence after the newest reading, from x to the right edge, with its label. */
  gap: { x: number; label: string } | null;
  legend: { label: string; color: string }[];
  axisColor: string;
}

export interface ChartInput {
  width: number;
  height: number;
  from: number;
  to: number;
  series: ChartSeriesInput[];
  references?: ChartReference[];
  /** Lowest value the y axis must show (degree heating weeks start at 0). */
  floor?: number;
}

const PAD = { top: 10, right: 92, bottom: 22, left: 44 };
const near = (other: ChartPoint | undefined, point: ChartPoint) => other !== undefined && Math.abs(other.t - point.t) <= GAP_MS;

/** Null when there is nothing to draw: no series has a point. */
export function chartGeometry({ width, height, from, to, series, references = [], floor }: ChartInput): ChartGeometry | null {
  if (!series.some((s) => s.points.length > 0)) return null;
  // A loop, not Math.min(...values): a combined chart can hold 80,000 points, past the argument limit.
  let [min, max] = [Infinity, -Infinity];
  const see = (v: number) => { if (v < min) min = v; if (v > max) max = v; };
  series.forEach((s) => s.points.forEach((p) => see(p.v)));
  references.forEach((r) => see(r.value));
  if (floor !== undefined) see(floor);
  const [lo, padHi] = padded([min, max]);
  const yTicks = niceTicks([floor === undefined ? lo : Math.max(floor, lo), padHi]);
  const [y0, hi] = [yTicks[0].value, yTicks[yTicks.length - 1].value];
  const gap = lastGap(series.map((s) => s.points), to);
  const [left, right, top, bottom] = [PAD.left, width - PAD.right, PAD.top, height - PAD.bottom];
  const x = (t: number) => left + ((t - from) / (to - from || 1)) * (right - left);
  const y = (v: number) => top + (1 - (v - y0) / (hi - y0 || 1)) * (bottom - top);
  const round = (n: number) => Math.round(n * 10) / 10;
  return {
    width, height, left, right, top, bottom,
    yTicks: yTicks.map((t) => ({ y: round(y(t.value)), label: t.label })),
    xTicks: timeTicks(from, to).map((t) => ({ x: round(x(t.value)), label: t.label })),
    series: series.filter((s) => s.points.length > 0).map((s) => ({ label: s.label, color: s.color, d: path(s.points, x, y) })),
    dots: series.flatMap((s) => s.points.filter((p, i) => !near(s.points[i - 1], p) && !near(s.points[i + 1], p))
      .map((p) => ({ x: round(x(p.t)), y: round(y(p.v)), color: s.color }))),
    references: references.map((r) => ({ y: round(y(r.value)), label: r.label, color: r.color })),
    gap: gap && x(gap.from) < right ? { x: round(Math.max(left, x(gap.from))), label: gapLabel(gap) } : null,
    legend: series.filter((s) => s.points.length > 0).map((s) => ({ label: s.label, color: s.color })),
    axisColor: AXIS_HEX,
  };
}

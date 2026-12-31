"use client";

import { PagedRows } from "@/components/table/paged-table";
import { useState } from "react";
import type { Buoy, Reading } from "@/lib/api/types";
import { VARIABLES, variableLabel } from "@/lib/variables";
import { GAP_MS, lastGap } from "@/lib/chart/axes";
import { bucketPoints, gapFor, type TimeScale } from "@/lib/dashboard/time-scale";
import { LogKey, LogMarks, useLogMarks } from "@/components/field-log/log-marks";
import { marksNear } from "@/lib/field-log";
import { EmptyRange } from "./empty-range";
import { Plot, timeTicks } from "./plot";
import { hoverTime, tableTime } from "@/lib/format";
import { TableDisclosure } from "@/components/ui/table-disclosure";

/** Series colours in a fixed order, keyed to each buoy's place in the fleet list (so a buoy keeps
 * its colour when others are filtered out). The order was chosen with the dataviz validator:
 * Tideline's series-3 and series-4 next to each other fail deuteranopia (ΔE 4.8); this order
 * passes adjacent-pair CVD separation (ΔE ≥ 9) in both themes. */
export const SERIES_ORDER = [1, 3, 5, 2, 4];
export const seriesColor = (index: number) => `var(--series-${SERIES_ORDER[index % SERIES_ORDER.length]})`;

const HEIGHT = 220;
export { GAP_MS };

type TraceBuoy = Pick<Buoy, "buoy_id" | "label"> & Partial<Pick<Buoy, "clock_lost" | "reported_at" | "last_seen_at">>;
interface Series { buoy: TraceBuoy; index: number; points: { t: number; v: number }[] }

function seriesFor(buoys: TraceBuoy[], readings: Record<number, Reading[]>, variable: string, scale: TimeScale): Series[] {
  return buoys.map((buoy, index) => ({
    buoy, index,
    points: bucketPoints((readings[buoy.buoy_id] ?? []).map((r) => ({ t: Date.parse(r.timestamp_utc), v: Number(r[variable]) }))
      .filter((p) => Number.isFinite(p.v)), scale),
  })).filter((s) => s.points.length > 0);
}

/** A path that lifts the pen across gaps of more than 26 hours, so a silent buoy shows as a gap. */
export function path(points: { t: number; v: number }[], x: (t: number) => number, y: (v: number) => number, gap = GAP_MS): string {
  return points.map((p, i) => `${i === 0 || p.t - points[i - 1].t > gap ? "M" : "L"}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join("");
}

interface TraceBayProps {
  buoys: TraceBuoy[];
  readings: Record<number, Reading[]>;
  variable: string;
  /** The time range, Unix ms, and the range in words. */
  from: number;
  now: number;
  phrase: string;
  /** How finely to draw the range; every reading when left out. */
  scale?: TimeScale;
}

export function TraceBay({ buoys, readings, variable, from, now, phrase, scale = "raw" }: TraceBayProps) {
  const [hover, setHover] = useState<number | null>(null);
  const series = seriesFor(buoys, readings, variable, scale);
  const marks = useLogMarks(series.map((s) => s.buoy), from, now);
  const unit = VARIABLES[variable]?.unit ?? "";
  if (series.length === 0) {
    return <EmptyRange what={`${variableLabel(variable).toLowerCase()} readings`} phrase={phrase} allHistory={phrase === "all history"}
      buoys={buoys.map((b) => ({ clock_lost: b.clock_lost ?? 0, reported_at: b.reported_at ?? null, last_seen_at: b.last_seen_at ?? null }))} />;
  }
  const values = series.flatMap((s) => s.points.map((p) => p.v));
  /* Readings are floats, so 21.62 can arrive as 21.619999999999997: show at most 3 decimals (2 averaged). */
  const shown = (v: number) => Number(v.toFixed(scale === "raw" ? 3 : 2));
  const nearest = (s: Series, t: number) => s.points.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a));

  return (
    <div className="sc-trace">
      {series.length > 1 && (
        <ul className="sc-legend" aria-label="Buoys">
          {series.map((s) => <li key={s.buoy.buoy_id}><i style={{ background: seriesColor(s.index) }} />{s.buoy.label}</li>)}
        </ul>
      )}
      <Plot height={HEIGHT} xDomain={[from, now]} yDomain={[Math.min(...values), Math.max(...values)]} xTicks={timeTicks(from, now)}
        unit={unit} gap={lastGap(series.map((s) => s.points), now)} onHover={setHover}
        ariaLabel={`${variableLabel(variable)}, ${phrase}`}
        overlay={({ x, width }) => hover !== null && (
          <div className="sc-trace__tip" style={{ left: Math.min(x(hover) + 12, width - 180) }}>
            <b>{hoverTime(hover)}</b>
            {series.map((s) => { const p = nearest(s, hover); return <div key={s.buoy.buoy_id}>{s.buoy.label}: {shown(p.v)} {unit}</div>; })}
            {marksNear(marks, hover, now - from).map((mark) => <div key={mark.id}>▼ {mark.text}</div>)}
          </div>
        )}>
        {({ x, y, top, bottom }) => (
          <>
            <LogMarks marks={marks} x={x} top={top} bottom={bottom} />
            {series.map((s) => <path key={s.buoy.buoy_id} className="sc-trace__line" d={path(s.points, x, y, gapFor(scale))} style={{ stroke: seriesColor(s.index) }} />)}
            {hover !== null && (
              <g>
                <line className="sc-trace__cross" x1={x(hover)} x2={x(hover)} y1={top} y2={bottom} />
                {series.map((s) => { const p = nearest(s, hover); return <circle key={s.buoy.buoy_id} className="sc-trace__dot" cx={x(p.t)} cy={y(p.v)} r={4} style={{ fill: seriesColor(s.index) }} />; })}
              </g>
            )}
          </>
        )}
      </Plot>
      <LogKey marks={marks} />
      <TableDisclosure>
        <PagedRows rows={series.flatMap((s) => s.points.slice(-10).map((p) => ({ s, p })))} noun="readings">
          {(page) => (
            <table className="sc-table">
              <thead><tr><th scope="col">Buoy</th><th scope="col">Taken (UTC)</th><th scope="col" className="n">{variableLabel(variable)} ({unit})</th></tr></thead>
              <tbody>
                {page.map(({ s, p }) => (
                  <tr key={`${s.buoy.buoy_id}-${p.t}`}><th scope="row">{s.buoy.label}</th><td className="sc-audit-table__when">{tableTime(p.t)}</td><td className="n">{shown(p.v)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </PagedRows>
      </TableDisclosure>
    </div>
  );
}

"use client";

import { PagedRows } from "@/components/table/paged-table";
import { EmptyRange } from "./empty-range";
import { useState, type CSSProperties } from "react";
import { Ago } from "@/components/ui/ago";
import type { Buoy, Reading } from "@/lib/api/types";
import { analyse, fixed, usablePoints } from "@/lib/dashboard/analysis";
import { METRIC_GROUPS, signed } from "@/lib/dashboard/metrics";
import { qcLabel, type QcResult } from "@/lib/dashboard/qc";
import type { TimeWindow } from "@/lib/dashboard/range";
import { loadTileOrder, mergeOrder, saveTileOrder, type TileOrder } from "@/lib/dashboard/tile-order";
import { loadTileSizes, saveTileSizes, withTileSize, type TileSize, type TileSizes } from "@/lib/dashboard/tile-sizes";
import type { Trend } from "@/lib/dashboard/stats";
import { VARIABLES, variableLabel } from "@/lib/variables";
import { MetricDetail, type BuoyAnalysis } from "./metric-detail";
import { HousingTile } from "./housing-tile";
import { Sparkline } from "./sparkline";
import { gapFor, scaleAnalysis } from "@/lib/dashboard/time-scale";
import { MetricGroup, type GroupTile } from "./metric-group";
import { useTileColumns } from "./tile-frame";
import { seriesColor } from "./trace-bay";
import { TableDisclosure } from "@/components/ui/table-disclosure";

type BayBuoy = Pick<Buoy, "buoy_id" | "label" | "tx_count_reported" | "clock_lost" | "reported_at" | "last_seen_at">;

const HOUSING_GROUP = "Power and housing";
const HOUSING_SEAL = "housing-seal";

interface MetricsBayProps {
  buoys: BayBuoy[];
  readings: Record<number, Reading[]>;
  window: TimeWindow;
}

/** Each buoy's analysis of one column, keeping the buoy's fleet position for its colour. */
export function analyses(props: MetricsBayProps, column: string): BuoyAnalysis[] {
  return props.buoys.flatMap((buoy, index) => {
    const analysis = analyse(props.readings[buoy.buoy_id] ?? [], column);
    return analysis ? [{ buoy, index, analysis: scaleAnalysis(analysis, props.window.scale ?? "raw") }] : [];
  });
}

/** The tile's shared value scale: every buoy's values that did not fail QC. */
function tileDomain(rows: BuoyAnalysis[]): [number, number] {
  const usable = rows.flatMap(({ analysis }) => usablePoints(analysis).map((p) => p.v));
  // When every reading failed QC, scale to the failed readings so they stay visible.
  const values = usable.length ? usable : rows.flatMap(({ analysis }) => analysis.points.map((p) => p.v));
  return values.length ? [Math.min(...values), Math.max(...values)] : [0, 1];
}

const ARROW: Record<Trend["direction"], string> = { rising: "▲ Rising", falling: "▼ Falling", steady: "— No clear trend", "too few": "Too few for a trend" };

function TrendLine({ trend, digits, unit }: { trend: Trend; digits: number; unit: string }) {
  const rate = trend.direction === "rising" || trend.direction === "falling" ? ` ${signed(trend.slopePerDay, digits + 1)} ${unit}/day` : "";
  return <span className="sc-metric__trend" title={`Theil–Sen slope; Mann–Kendall p < 0.05 on ${trend.basis === "daily medians" ? "daily medians" : "each transmit hour"}`}>{ARROW[trend.direction]}{rate}</span>;
}

const QC_MARK = { ok: "✓", caution: "!", failed: "✕" } as const;

/** QC in a word and a mark, light enough to sit beside the title. */
function QcStatus({ qc }: { qc: Pick<QcResult, "suspect" | "fail"> }) {
  const tone = qc.fail ? "failed" : qc.suspect ? "caution" : "ok";
  return (
    <span className={`sc-qc sc-qc--${tone}`} title="Automated quality control after IOOS QARTOD">
      <i aria-hidden="true">{QC_MARK[tone]}</i>{qcLabel(qc)}
    </span>
  );
}

/** One measure: each buoy's newest value, 24 h change, sparkline, spread and trend. */
export function MetricTile({ column, rows, multi, window, onOpen }: { column: string; rows: BuoyAnalysis[]; multi: boolean; window: TimeWindow; onOpen: () => void }) {
  const unit = VARIABLES[column]?.unit ?? "";
  const domain = tileDomain(rows);
  const total = rows.reduce((sum, r) => ({ suspect: sum.suspect + r.analysis.qc.suspect, fail: sum.fail + r.analysis.qc.fail }), { suspect: 0, fail: 0 });
  return (
    <article className="sc-metric" aria-label={variableLabel(column)} style={{ "--rows": rows.length } as CSSProperties}>
      <header className="sc-metric__head">
        <button type="button" className="sc-metric__open" onClick={onOpen} aria-label={`Open the ${variableLabel(column).toLowerCase()} analysis`}>
          <span className="sc-metric__name">{rows[0].analysis.profile.title ?? variableLabel(column)}</span>
          {unit && <span className="sc-metric__unit">{unit}</span>}
        </button>
        <QcStatus qc={total} />
      </header>
      {rows.map(({ buoy, index, analysis: a }) => (
        <div key={buoy.buoy_id} className="sc-metric__row">
          {multi && <span className="sc-metric__buoy"><i style={{ background: seriesColor(index) }} />{buoy.label}</span>}
          <span className="sc-metric__figure">
            <span className="sc-metric__value">{a.stats.latest.v.toFixed(a.digits)}</span>
            <span className="sc-metric__change" title="Change from the reading closest to 24 h earlier">
              {a.stats.change === null ? "Δ 24 h: n/a" : `Δ 24 h: ${signed(a.stats.change, a.digits)}`}
            </span>
          </span>
          <Sparkline points={a.points} from={window.from} to={window.now} color={seriesColor(index)} unit={unit} digits={a.digits}
            gap={gapFor(window.scale ?? "raw")} domain={domain} form={a.profile.form} band={a.spread ? [a.spread.q1, a.spread.q3] : undefined} flags={a.qc.flags} references={a.profile.references}
            label={`${variableLabel(column)}${multi ? ` · ${buoy.label}` : ""}`} phrase={window.phrase} focusable={false} />
          <span className="sc-metric__range">
            {a.spread ? `median ${a.spread.median.toFixed(a.digits)} · IQR ${a.spread.q1.toFixed(a.digits)} to ${a.spread.q3.toFixed(a.digits)}` : "no usable readings"} · <Ago ms={a.stats.latest.t} />
          </span>
          <TrendLine trend={a.trend} digits={a.digits} unit={unit} />
        </div>
      ))}
    </article>
  );
}

function StatsTable({ shown }: { shown: { column: string; rows: BuoyAnalysis[] }[] }) {
  return (
    <TableDisclosure label="Show every metric as a table">
      <PagedRows rows={shown.flatMap(({ column, rows }) => rows.map((row) => ({ column, ...row })))} noun="rows">
        {(page) => (
          <table className="sc-table">
            <thead>
              <tr><th scope="col">Metric</th><th scope="col">Buoy</th><th scope="col" className="n">Latest</th><th scope="col" className="n">24 h change</th>
                <th scope="col" className="n">Median</th><th scope="col" className="n">IQR</th><th scope="col" className="n">Min – max</th>
                <th scope="col" className="n">Trend /day</th><th scope="col" className="n">Readings</th><th scope="col">QC</th></tr>
            </thead>
            <tbody>
              {page.map(({ column, buoy, analysis: a }) => (
                <tr key={`${column}-${buoy.buoy_id}`}>
                  <th scope="row">{variableLabel(column)}{VARIABLES[column]?.unit ? ` (${VARIABLES[column].unit})` : ""}</th>
                  <td>{buoy.label}</td>
                  <td className="n">{a.stats.latest.v.toFixed(a.digits)}</td>
                  <td className="n">{a.stats.change === null ? "—" : signed(a.stats.change, a.digits)}</td>
                  <td className="n">{a.spread ? a.spread.median.toFixed(a.digits) : "—"}</td>
                  <td className="n">{a.spread ? `${a.spread.q1.toFixed(a.digits)} to ${a.spread.q3.toFixed(a.digits)}` : "—"}</td>
                  <td className="n">{a.stats.min === null ? "—" : `${fixed(a.stats.min, a.digits)} – ${fixed(a.stats.max, a.digits)}`}</td>
                  <td className="n">{a.trend.direction === "rising" || a.trend.direction === "falling" ? signed(a.trend.slopePerDay, a.digits + 1) : a.trend.direction === "steady" ? "no trend" : "—"}</td>
                  <td className="n">{a.stats.count}</td>
                  <td>{qcLabel(a.qc)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PagedRows>
    </TableDisclosure>
  );
}

/** Every measured number, grouped (water, soundscape, power and housing). Each tile shows every
 * buoy's newest value, 24 h change, a sparkline over the chosen range on a shared time and value scale with the
 * IQR as a band and QC-flagged points marked, the median and IQR, and a robust trend. A tile
 * opens the metric's full analysis; its grip moves it within its section. Metrics with nothing in the window are named, not hidden. */
export function MetricsBay(props: MetricsBayProps) {
  // The open analysis is kept in the address (?metric=temp_c), so it can be linked (audit 1, D11).
  const [open, setOpenState] = useState<string | null>(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("metric")));
  const setOpen = (column: string | null) => {
    setOpenState(column);
    const url = new URL(window.location.href);
    if (column) url.searchParams.set("metric", column);
    else url.searchParams.delete("metric");
    window.history.replaceState(null, "", url);
  };
  // The bay renders only after readings load in the browser, so storage is there on first render.
  const [sizes, setSizes] = useState<TileSizes>(loadTileSizes);
  const [columns, rootRef] = useTileColumns();
  const resize = (key: string) => (size: TileSize | null) => setSizes((current) => {
    const next = withTileSize(current, key, size);
    saveTileSizes(next);
    return next;
  });
  const [order, setOrder] = useState<TileOrder>(loadTileOrder);
  const reorder = (group: string, keys: string[]) => setOrder((current) => {
    const next = { ...current, [group]: mergeOrder(current[group], keys) };
    saveTileOrder(next);
    return next;
  });
  const multi = props.buoys.length > 1;
  const groups = METRIC_GROUPS.map((group) => ({
    name: group.name,
    metrics: group.columns.map((column) => ({ column, rows: analyses(props, column) })),
  }));
  const shown = groups.flatMap((g) => g.metrics.filter((m) => m.rows.length > 0));
  const missing = groups.flatMap((g) => g.metrics.filter((m) => m.rows.length === 0).map((m) => variableLabel(m.column)));
  const opened = shown.find((m) => m.column === open);
  if (props.buoys.length === 0) return <p className="sc-help">No buoys yet.</p>;
  if (shown.length === 0) return <EmptyRange what="readings" phrase={props.window.phrase} allHistory={props.window.allHistory} buoys={props.buoys} />;
  return (
    <div className="sc-metrics" ref={rootRef}>
      <div className="sc-metrics__key">
        {multi && (
          <ul className="sc-legend" aria-label="Buoys">
            {props.buoys.map((b, i) => <li key={b.buoy_id}><i style={{ background: seriesColor(i) }} />{b.label}</li>)}
          </ul>
        )}
        {/* A key, not a paragraph (audit 1, D8): what the marks mean, the method one click away. */}
        <span className="sc-help sc-metrics__legend"><i className="sc-key-mark sc-key-mark--band" /> middle 50 % · <i className="sc-key-mark sc-key-mark--suspect" /> suspect · <i className="sc-key-mark sc-key-mark--fail" /> failed QC</span>
      </div>
      {groups.map((group) => {
        const tiles: GroupTile[] = group.metrics.filter((m) => m.rows.length > 0).map((m) => ({
          key: m.column, name: variableLabel(m.column),
          node: <MetricTile column={m.column} rows={m.rows} multi={multi} window={props.window} onOpen={() => setOpen(m.column)} />,
        }));
        // The housing seal comes from packet flags, so it shows even when the %RH value never arrives.
        if (group.name === HOUSING_GROUP) tiles.push({ key: HOUSING_SEAL, name: "Housing seal", node: <HousingTile buoys={props.buoys} readings={props.readings} multi={multi} /> });
        if (tiles.length === 0) return null;
        return (
          <MetricGroup key={group.name} name={group.name} tiles={tiles} saved={order[group.name]} sizes={sizes} columns={columns}
            onOrder={(keys) => reorder(group.name, keys)} onSize={resize} />
        );
      })}
      {missing.length > 0 && (
        <details className="sc-help">
          <summary>{missing.length} {missing.length === 1 ? "measure has" : "measures have"} no data in this range</summary>
          {missing.join(", ")}. Some are not sent over the radio (housing temperature and humidity stay on the SD card; Housing
          seal shows their alarm instead), turbidity is not yet calibrated to FAU, and the rest had no recording.
        </details>
      )}
      <StatsTable shown={shown} />
      {opened && <MetricDetail column={opened.column} rows={opened.rows} window={props.window} readings={props.readings} onClose={() => setOpen(null)} />}
    </div>
  );
}

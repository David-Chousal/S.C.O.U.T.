"use client";

import { PagedRows } from "@/components/table/paged-table";
import { EmptyRange } from "./empty-range";
import { SignalMeter } from "@/components/status/signal-meter";
import { Ago } from "@/components/ui/ago";
import type { Buoy, BuoySettings, HeatStressView, Reading } from "@/lib/api/types";
import { BAY_KINDS, type BayConfig } from "@/lib/dashboard/layout";
import { lastHeard, tableTime, packetsADay } from "@/lib/format";
import { VARIABLES, variableLabel } from "@/lib/variables";
import { freshness } from "@/components/stations/stations-board";
import { HealthBay } from "./health-bay";
import { HeatStressBay } from "./heat-stress-bay";
import { MetricsBay } from "./metrics-bay";
import { TraceBay } from "./trace-bay";
import type { TimeScale } from "@/lib/dashboard/time-scale";

const HOUR = 3600 * 1000;

export interface BoardData {
  buoys: Buoy[];
  /** Each buoy's readings over the chosen range, oldest first. */
  readings: Record<number, Reading[]>;
  now: number;
  /** Where the range starts, Unix ms (for all history, the oldest reading). */
  from: number;
  /** The range in words, e.g. "last 7 days" or "all history". */
  phrase: string;
  /** The range is all history (each buoy then counts from its own first reading). */
  allHistory: boolean;
  /** How finely charts draw the range; every reading when left out. */
  scale?: TimeScale;
  /** True when all history was longer than one load and the oldest readings were left out. */
  truncated?: boolean;
  /** Heat stress per buoy (SCO-314): undefined while loading, null if it failed. */
  heat?: HeatStressView | null;
  /** Firmware slots and remote settings, for schedule-aware link health; null until loaded or if it failed. */
  schedule?: BuoySettings | null;
}

const buoyLabel = (data: BoardData, id?: number) => data.buoys.find((b) => b.buoy_id === id)?.label ?? `Buoy ${id}`;

/** What a bay is called in its head, the library and its move/remove controls. */
export function bayName(bay: BayConfig, data: BoardData): string {
  if (bay.kind === "readout") return `${variableLabel(bay.variable ?? "")} · ${buoyLabel(data, bay.buoy)}`;
  if (bay.kind === "trace") return `${variableLabel(bay.variable ?? "")} · ${data.phrase}`;
  if (bay.kind === "latest") return `Latest readings · ${buoyLabel(data, bay.buoy)}`;
  if (bay.kind === "heat") return "Heat stress · NOAA Coral Reef Watch";
  if (bay.kind === "metrics") return `Every metric · ${data.phrase}`;
  return BAY_KINDS[bay.kind].name;
}

function Readout({ bay, data }: { bay: BayConfig; data: BoardData }) {
  const rows = data.readings[bay.buoy ?? 0] ?? [];
  const latest = [...rows].reverse().find((r) => r[bay.variable ?? ""]);
  if (!latest) return <EmptyRange what="readings" phrase={data.phrase} allHistory={data.allHistory} buoys={data.buoys.filter((b) => b.buoy_id === bay.buoy)} />;
  return (
    <div>
      <div className="sc-dash-readout">{latest[bay.variable ?? ""]}<small>{VARIABLES[bay.variable ?? ""]?.unit}</small></div>
      <span className="sc-help">Taken <Ago ms={Date.parse(latest.timestamp_utc)} /></span>
    </div>
  );
}

function Fleet({ data }: { data: BoardData }) {
  if (data.buoys.length === 0) return <p className="sc-help">No buoys yet.</p>;
  return (
    <div className="sc-list">
      {data.buoys.map((buoy) => (
        <div key={buoy.buoy_id} className="sc-list__row">
          <span className="sc-list__main"><strong>{buoy.label}</strong><span>heard <Ago ms={lastHeard(buoy)} /> · {packetsADay(buoy.tx_count_reported ?? 3)}</span></span>
          <span className="sc-list__end"><SignalMeter {...freshness(lastHeard(buoy), data.now, 9 * HOUR)} /></span>
        </div>
      ))}
    </div>
  );
}

function Latest({ bay, data }: { bay: BayConfig; data: BoardData }) {
  const rows = [...(data.readings[bay.buoy ?? 0] ?? [])].reverse().slice(0, 6);
  if (rows.length === 0) return <EmptyRange what="readings" phrase={data.phrase} allHistory={data.allHistory} buoys={data.buoys.filter((b) => b.buoy_id === bay.buoy)} />;
  // Turbidity as the tiles show it, the sensor voltage, until it is calibrated to FAU (audit 1, D10).
  const columns = ["temp_c", "turbidity_v", "battery_v"];
  return (
    <PagedRows rows={rows} noun="readings">
      {(page) => (
        <table className="sc-table">
          <thead><tr><th scope="col">Taken (UTC)</th>{columns.map((c) => <th key={c} scope="col" className="n">{variableLabel(c)} ({VARIABLES[c].unit})</th>)}</tr></thead>
          <tbody>
            {page.map((r) => (
              <tr key={`${r.record_seq}-${r.timestamp_utc}`}>
                <td className="sc-audit-table__when">{tableTime(Date.parse(r.timestamp_utc))}</td>
                {columns.map((c) => <td key={c} className="n">{r[c] || <span className="sc-help">Not measured</span>}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </PagedRows>
  );
}

/** One bay: a rail-hung bay with its name, holding the content its kind shows. */
export function BayContent({ bay, data }: { bay: BayConfig; data: BoardData }) {
  return (
    <section className="sc-bay" aria-label={bayName(bay, data)}>
      <div className="sc-bay__head"><h2 className="sc-bay__title">{bayName(bay, data)}</h2></div>
      {bay.kind === "health" && <HealthBay buoys={data.buoys} readings={data.readings} heat={data.heat} schedule={data.schedule} window={data} />}
      {bay.kind === "metrics" && <MetricsBay buoys={data.buoys} readings={data.readings} window={data} />}
      {bay.kind === "readout" && <Readout bay={bay} data={data} />}
      {bay.kind === "trace" && <TraceBay buoys={data.buoys} readings={data.readings} variable={bay.variable ?? "temp_c"} from={data.from} now={data.now} phrase={data.phrase} scale={data.scale} />}
      {bay.kind === "fleet" && <Fleet data={data} />}
      {bay.kind === "latest" && <Latest bay={bay} data={data} />}
      {bay.kind === "heat" && <HeatStressBay view={data.heat} />}
    </section>
  );
}

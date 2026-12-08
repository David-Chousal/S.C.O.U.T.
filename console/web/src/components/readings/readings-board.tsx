"use client";

import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Ago } from "@/components/ui/ago";
import { api } from "@/lib/api/client";
import type { Fleet, Reading } from "@/lib/api/types";
import { Segmented } from "@/components/ui/segmented";
import { tableTime } from "@/lib/format";
import { SortHeader } from "@/components/table/sort-header";
import { nextSort, sortRows, type Sort } from "@/lib/table-sort";
import { usePreferences, useWhen } from "@/lib/preferences-context";
import { useApi } from "@/lib/use-api";

const SHOWN = 50;

/** The values a reading carries, in the order people look for them. Blank means not measured. */
const COLUMNS = [
  { key: "temp_c", label: "Water", unit: "°C" },
  { key: "turbidity_fau", label: "Turbidity", unit: "FAU" },
  { key: "battery_v", label: "Battery", unit: "V" },
  { key: "internal_humidity_pct", label: "Housing humidity", unit: "%" },
] as const;

const value = (reading: Reading, key: string) => reading[key] || "—";
const HOUR = 3600 * 1000;
/** Late past two missed slots (9 h at 3 a day), silent past a day and a bit, as Fleet judges it (RD3). */
const ageClass = (ms: number, now: number) => (now - ms > 26 * HOUR ? " sc-age--silent" : now - ms > 9 * HOUR ? " sc-age--late" : "");

function Latest({ reading }: { reading: Reading }) {
  const [now] = useState(() => Date.now());
  const taken = Date.parse(reading.timestamp_utc);
  return (
    <section className="sc-bay" aria-label="Latest reading">
      <div className="sc-bay__head">
        <h2 className="sc-bay__title">Latest reading</h2>
        <span className={`sc-help${ageClass(taken, now)}`}>Taken <Ago ms={taken} /></span>
      </div>
      <dl className="sc-readings-latest">
        {COLUMNS.map((column) => (
          <div key={column.key}>
            <dt className="sc-tag">{column.label}</dt>
            <dd>{reading[column.key] ? <>{reading[column.key]}<small>{column.unit}</small></> : <span className="sc-help">Not measured</span>}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ReadingsTable({ readings }: { readings: Reading[] }) {
  const when = useWhen();
  const utcZone = usePreferences().preferences.time !== "local";
  const [sort, setSort] = useState<Sort>({ key: "timestamp_utc", dir: "descending" });
  const sorted = sortRows(readings, sort, (reading, key) => String(reading[key] ?? ""));
  const onSort = (key: string) => setSort(nextSort(sort, key, key === "timestamp_utc" ? "descending" : "ascending"));
  return (
    <section className="sc-bay" aria-labelledby="readings-title">
      <div className="sc-bay__head">
        <h2 className="sc-bay__title" id="readings-title">Readings</h2>
        <span className="sc-help">The last {SHOWN} · select a heading to sort</span>
      </div>
      <div className="sc-table-wrap">
        <table className="sc-table sc-table--read-across">
          <thead>
            <tr>
              <SortHeader column="timestamp_utc" sort={sort} onSort={onSort}>{utcZone ? "Taken (UTC)" : "Taken"}</SortHeader>
              {COLUMNS.map((column) => <SortHeader key={column.key} column={column.key} sort={sort} onSort={onSort} numeric>{column.label} ({column.unit})</SortHeader>)}
              <th scope="col">Flags</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((reading) => (
              <tr key={`${reading.record_seq}-${reading.timestamp_utc}`}>
                <td className="sc-audit-table__when">{utcZone ? tableTime(Date.parse(reading.timestamp_utc)) : when(Date.parse(reading.timestamp_utc))}</td>
                {COLUMNS.map((column) => <td key={column.key} className="n">{value(reading, column.key)}</td>)}
                <td><span className="sub">{reading.flags?.replaceAll("|", " · ") || "—"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** The buoy named in the address (?buoy=2, as Fleet's "Readings" item links), if it is listed. */
function buoyFromUrl(ids: number[]): number | null {
  if (typeof window === "undefined") return null;
  const wanted = Number(new URLSearchParams(window.location.search).get("buoy"));
  return ids.includes(wanted) ? wanted : null;
}

/** The Readings page: what each buoy measured, newest first, as the shore stations pushed it. */
export function ReadingsBoard() {
  const fleet = useApi<Fleet>(api.fleet);
  const [picked, setPicked] = useState<number | null>(null);
  const [readings, setReadings] = useState<Reading[] | null>(null);
  const [error, setError] = useState("");
  const ids = fleet.data?.buoys.map((b) => b.buoy_id) ?? [];
  const buoyId = picked ?? buoyFromUrl(ids) ?? ids[0] ?? null;

  function pick(id: number) {
    setReadings(null);
    setPicked(id);
    const url = new URL(window.location.href);
    url.searchParams.set("buoy", String(id));
    window.history.replaceState(null, "", url);
  }

  useEffect(() => {
    if (buoyId === null) return;
    let live = true;
    api.readings(buoyId, SHOWN).then(
      (reply) => live && setReadings(reply.readings),
      (failure: unknown) => live && setError(failure instanceof Error ? failure.message : "Could not load readings."),
    );
    return () => {
      live = false;
    };
  }, [buoyId]);

  if (fleet.error || error) return <LoadFailure error={fleet.error || error} onRetry={() => window.location.reload()} />;
  if (!fleet.data) return <DelayedSkeleton rows={6} label="Loading buoys" />;
  if (fleet.data.buoys.length === 0) {
    return <EmptyState status="No buoys" title="No buoys yet">A buoy appears when its shore station first pushes a reading.</EmptyState>;
  }
  return (
    <>
      {fleet.data.buoys.length > 1 && (
        <Segmented label="Buoy" value={String(buoyId)} onChange={(id) => pick(Number(id))}
          options={fleet.data.buoys.map((buoy) => ({ value: String(buoy.buoy_id), label: buoy.label }))} />
      )}
      {readings === null && <DelayedSkeleton rows={8} label="Loading readings" />}
      {readings?.length === 0 && (
        <EmptyState status="No readings" title="No readings yet">
          This buoy is listed, but no shore station has pushed one of its readings.
        </EmptyState>
      )}
      {readings && readings.length > 0 && (
        <>
          <Latest reading={readings[0]} />
          <ReadingsTable readings={readings} />
        </>
      )}
    </>
  );
}

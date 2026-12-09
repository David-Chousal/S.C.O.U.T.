"use client";

import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Key } from "@/components/ui/key";
import { RangeSelect } from "@/components/ui/range-select";
import { phraseIn, rangeFromSearch, requestBounds, rangeOption, type RangeId } from "@/lib/dashboard/range";
import { mergePage, olderBound, qcMarks, readingsCsv, rowKey, type QcMarks } from "@/lib/readings/explorer";
import { EmptyState } from "@/components/feedback/empty-state";
import { Ago } from "@/components/ui/ago";
import { api } from "@/lib/api/client";
import type { Fleet, Reading } from "@/lib/api/types";
import { Segmented } from "@/components/ui/segmented";
import { tableTime } from "@/lib/format";
import { Pager } from "@/components/table/pager";
import { SortHeader } from "@/components/table/sort-header";
import { nextSort, sortRows, type Sort } from "@/lib/table-sort";
import { usePreferences, useWhen } from "@/lib/preferences-context";
import { useApi } from "@/lib/use-api";

/** Readings fetched per request; Next past the last loaded row fetches the next batch back (audit 1, RD1). */
const PAGE = 100;
/** Rows per page the table offers; the first is the default. */
const PAGE_SIZES = [20, 50, 100] as const;
const QC_WORD: Record<number, string> = { 3: "Suspect", 4: "Fail" };

/** The values a reading carries, in the order people look for them. Blank means not measured. */
const COLUMNS = [
  { key: "temp_c", label: "Water", unit: "°C" },
  // The sensor voltage, as the Dashboard shows it, until turbidity is calibrated to FAU (audit 1, D10);
  // turbidity_fau is empty in every reading until then.
  { key: "turbidity_v", label: "Turbidity sensor", unit: "V" },
  { key: "battery_v", label: "Battery", unit: "V" },
  { key: "internal_humidity_pct", label: "Housing humidity", unit: "%" },
] as const;

const measured = (reading: Reading, key: string) => (reading[key] ?? "").trim() !== "";
/** A blank is "not measured", said in words rather than a bare dash (audit 2, CP5). */
const value = (reading: Reading, key: string) => (measured(reading, key) ? reading[key] : <span className="sc-help">Not measured</span>);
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

interface ReadingsTableProps {
  readings: Reading[];
  marks: QcMarks;
  phrase: string;
  hasOlder: boolean;
  loadingOlder: boolean;
  onOlder: () => Promise<void>;
  onDownload: () => void;
}

function ReadingsTable({ readings, marks, phrase, hasOlder, loadingOlder, onOlder, onDownload }: ReadingsTableProps) {
  const when = useWhen();
  const utcZone = usePreferences().preferences.time !== "local";
  const [sort, setSort] = useState<Sort>({ key: "timestamp_utc", dir: "descending" });
  const sorted = sortRows(readings, sort, (reading, key) => String(reading[key] ?? ""));
  const [pageIndex, setPageIndex] = useState(0);
  const onSort = (key: string) => {
    setSort(nextSort(sort, key, key === "timestamp_utc" ? "descending" : "ascending"));
    setPageIndex(0);
  };
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZES[0]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const page = Math.min(pageIndex, pageCount - 1);
  const first = page * pageSize;
  const shown = sorted.slice(first, first + pageSize);
  const total = `${readings.length}${hasOlder ? "+" : ""}`;
  // A page past the loaded rows asks for the next batch back first.
  async function goTo(next: number) {
    if (next >= pageCount) await onOlder();
    setPageIndex(next);
  }
  // A column with no value in any loaded reading becomes one sentence, not a column of blanks (CP5).
  const columns = COLUMNS.filter((c) => readings.some((r) => measured(r, c.key)));
  const unmeasured = COLUMNS.filter((c) => !columns.includes(c)).map((c) => c.label.toLowerCase());
  return (
    <section className="sc-bay" aria-labelledby="readings-title">
      <div className="sc-bay__head">
        <h2 className="sc-bay__title" id="readings-title">Readings</h2>
        <span className="sc-row">
          <span className="sc-help">{total} readings · {phrase}</span>
          <Link className="sc-link sc-link--go" href="/dashboard/?metric=temp_c">Chart on the Dashboard <span className="sc-link__arrow" aria-hidden="true">→</span></Link>
          <Key size="sm" icon="export" onClick={onDownload}>Download CSV</Key>
        </span>
      </div>
      {unmeasured.length > 0 && <p className="sc-help">Not measured in these readings: {unmeasured.join(", ")}.</p>}
      <div className="sc-table-frame">
        <div className="sc-table-wrap sc-table-wrap--capped">
          <table className="sc-table sc-table--read-across">
            <thead>
              <tr>
                <SortHeader column="timestamp_utc" sort={sort} onSort={onSort}>{utcZone ? "Taken (UTC)" : "Taken"}</SortHeader>
                {columns.map((column) => <SortHeader key={column.key} column={column.key} sort={sort} onSort={onSort} numeric>{column.label} ({column.unit})</SortHeader>)}
                <th scope="col">Flags</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((reading) => (
                <tr key={`${reading.record_seq}-${reading.timestamp_utc}`}>
                  <td className="sc-audit-table__when">{utcZone ? tableTime(Date.parse(reading.timestamp_utc)) : when(Date.parse(reading.timestamp_utc))}</td>
                  {columns.map((column) => {
                    const flag = marks.get(rowKey(reading))?.[column.key];
                    return (
                      <td key={column.key} className="n">
                        {/* Left-aligned values, the QC chip right after the number. */}
                        {value(reading, column.key)}
                        {flag && <span className={`sc-badge sc-issue sc-issue--${flag.code === 4 ? "failed" : "caution"} sc-qcell__mark`}
                          title={flag.tests.join(", ")}>{QC_WORD[flag.code]}</span>}
                      </td>
                    );
                  })}
                  <td><span className="sub">{reading.flags?.replaceAll("|", " · ") || "None"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pager label="Readings pages" page={page} pageCount={pageCount} hasMore={hasOlder} busy={loadingOlder}
          onPage={(next) => void goTo(next)} pageSize={pageSize} pageSizes={PAGE_SIZES}
          onPageSize={(size) => { setPageSize(size); setPageIndex(0); }}
          summary={loadingOlder ? "Loading older readings…" : `${first + 1}–${first + shown.length} of ${total} readings`} />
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

/** The range named in the address (?range=30d), else 7 days. */
function rangeFromUrl(): RangeId {
  return (typeof window === "undefined" ? null : rangeFromSearch(window.location.search)) ?? "7d";
}

function setParam(key: string, value: string) {
  const url = new URL(window.location.href);
  url.searchParams.set(key, value);
  window.history.replaceState(null, "", url);
}

function download(name: string, text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

interface Loaded { rows: Reading[]; hasOlder: boolean; from: string }

/** The Readings page: what each buoy measured over a range, newest first, paged back on request,
 * each value marked with its QC flag, and the loaded rows as CSV (audit 1, RD1). */
export function ReadingsBoard() {
  const fleet = useApi<Fleet>(api.fleet);
  const [picked, setPicked] = useState<number | null>(null);
  const [range, setRange] = useState<RangeId>(rangeFromUrl);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState("");
  const ids = fleet.data?.buoys.map((b) => b.buoy_id) ?? [];
  const buoyId = picked ?? buoyFromUrl(ids) ?? ids[0] ?? null;
  const fail = (failure: unknown) => setError(failure instanceof Error ? failure.message : "Could not load readings.");

  function pick(id: number) {
    setLoaded(null);
    setPicked(id);
    setParam("buoy", String(id));
  }

  function pickRange(id: RangeId) {
    setLoaded(null);
    setRange(id);
    setParam("range", id);
  }

  useEffect(() => {
    if (buoyId === null) return;
    let live = true;
    const [from, to] = requestBounds(range, Date.now());
    api.readingsPage(buoyId, from, to, PAGE).then(
      (reply) => live && setLoaded({ rows: reply.readings, hasOlder: reply.readings.length === PAGE, from }),
      (failure: unknown) => live && fail(failure),
    );
    return () => {
      live = false;
    };
  }, [buoyId, range]);

  async function older() {
    if (!loaded || buoyId === null) return;
    setLoadingOlder(true);
    try {
      const reply = await api.readingsPage(buoyId, loaded.from, olderBound(loaded.rows), PAGE);
      setLoaded({ ...loaded, rows: mergePage(loaded.rows, reply.readings), hasOlder: reply.readings.length === PAGE });
    } catch (failure: unknown) {
      fail(failure);
    } finally {
      setLoadingOlder(false);
    }
  }

  if (fleet.error || error) return <LoadFailure error={fleet.error || error} onRetry={() => window.location.reload()} />;
  if (!fleet.data) return <DelayedSkeleton rows={6} label="Loading buoys" />;
  if (fleet.data.buoys.length === 0) {
    return <EmptyState status="No buoys" title="No buoys yet">A buoy appears when its shore station first pushes a reading.</EmptyState>;
  }
  const buoy = fleet.data.buoys.find((b) => b.buoy_id === buoyId);
  const phrase = rangeOption(range).phrase;
  const columns = COLUMNS.map((c) => c.key);
  return (
    <>
      <span className="sc-row">
        {fleet.data.buoys.length > 1 && (
          <Segmented size="sm" label="Buoy" value={String(buoyId)} onChange={(id) => pick(Number(id))}
            options={fleet.data.buoys.map((b) => ({ value: String(b.buoy_id), label: b.label }))} />
        )}
        <RangeSelect value={range} onChange={pickRange} />
      </span>
      {loaded === null && <DelayedSkeleton rows={8} label="Loading readings" />}
      {loaded?.rows.length === 0 && (
        <EmptyState status="No readings" title={`No readings ${phraseIn(phrase)}`}>
          {range === "all" ? "This buoy is listed, but no shore station has pushed one of its readings."
            : <Key size="sm" onClick={() => pickRange("all")}>Show all history</Key>}
        </EmptyState>
      )}
      {loaded && loaded.rows.length > 0 && (
        <>
          <Latest reading={loaded.rows[0]} />
          <ReadingsTable readings={loaded.rows} marks={qcMarks(loaded.rows, columns)} phrase={phrase}
            hasOlder={loaded.hasOlder} loadingOlder={loadingOlder} onOlder={older}
            onDownload={() => download(`scout-${buoy?.label ?? buoyId}-readings-${range}.csv`, readingsCsv(loaded.rows, columns))} />
        </>
      )}
    </>
  );
}

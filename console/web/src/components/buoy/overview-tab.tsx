"use client";

import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import { HousingTile } from "@/components/dashboard/housing-tile";
import { MetricDetail } from "@/components/dashboard/metric-detail";
import { analyses, MetricTile } from "@/components/dashboard/metrics-bay";
import { EmptyState } from "@/components/feedback/empty-state";
import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { transmitsLabel } from "@/components/fleet/fleet-list";
import { api } from "@/lib/api/client";
import type { Buoy, BuoySettings } from "@/lib/api/types";
import { buoyHealth, nextTransmit, runningSettings, slotsInUse, utcClock } from "@/lib/buoy-status";
import { rangeOption, requestBounds, windowStart, type RangeId, type TimeWindow } from "@/lib/dashboard/range";
import { lastHeard } from "@/lib/format";
import { useProseTime } from "@/lib/preferences-context";
import { useApi } from "@/lib/use-api";

const RANGE: RangeId = "7d";
/** What people open a buoy's page to check; the Dashboard has every other measure. Each is the first
 * column with readings: turbidity is the sensor's voltage until it is calibrated to FAU. */
const MEASURES = [["temp_c"], ["turbidity_fau", "turbidity_v"], ["battery_v"]] as const;
const SETTINGS_WORD: Record<string, string> = { default: "Default", confirmed: "In sync", pending: "Pending", unreported: "Pending", rejected: "Rejected" };

function Latest({ buoy, now }: { buoy: Buoy; now: number }) {
  const proseTime = useProseTime();
  const [open, setOpen] = useState<string | null>(null);
  const { data, error, reload } = useApi(useCallback(() => api.readingsBetween(buoy.buoy_id, ...requestBounds(RANGE, now)), [buoy.buoy_id, now]));
  if (!data) return error ? <LoadFailure error={error} onRetry={reload} /> : <DelayedSkeleton rows={4} label="Loading the latest readings" />;

  // The analysis reads oldest first; the API answers newest first.
  const rows = data.readings.toSorted((a, b) => Date.parse(a.timestamp_utc) - Date.parse(b.timestamp_utc));
  const readings = { [buoy.buoy_id]: rows };
  const window: TimeWindow = { from: windowStart(RANGE, now, readings), now, phrase: rangeOption(RANGE).phrase, allHistory: false };
  const tiles = MEASURES.flatMap((columns) => columns.map((column) => ({ column, rows: analyses({ buoys: [buoy], readings, window }, column) }))
    .filter((tile) => tile.rows.length > 0).slice(0, 1));
  const opened = tiles.find((tile) => tile.column === open);
  const heard = lastHeard(buoy);
  if (rows.length === 0) {
    return (
      <EmptyState status="No readings" title="No readings in the last 7 days"
        action={heard ? <Link className="sc-key" href={`/readings/?buoy=${buoy.buoy_id}&range=all`}>Show all history</Link> : undefined}>
        {heard ? `The last packet came ${proseTime(heard)}.` : "Readings appear here once a shore station passes on this buoy's first packet."}
      </EmptyState>
    );
  }
  return (
    <>
      <div className="sc-buoy__tiles">
        {tiles.map((tile) => <MetricTile key={tile.column} column={tile.column} rows={tile.rows} multi={false} window={window} onOpen={() => setOpen(tile.column)} />)}
        <HousingTile buoys={[buoy]} readings={readings} multi={false} />
      </div>
      {opened && <MetricDetail column={opened.column} rows={opened.rows} window={window} readings={readings} onClose={() => setOpen(null)} />}
    </>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return <div className="sc-buoy__fact"><dt className="sc-tag">{label}</dt><dd>{children}</dd></div>;
}

/** A buoy's Overview: what it measured lately, then how it is set up. */
export function OverviewTab({ buoy, data, now }: { buoy: Buoy; data: BuoySettings; now: number }) {
  const settings = runningSettings(buoy, data.firmware.remote);
  const slots = slotsInUse(data.firmware.slotsSod, settings.tx_count ?? 3, settings.slot_phase_h ?? 0);
  const next = buoy.disconnected_at ? null : nextTransmit(slots, now);
  const onTime = buoyHealth(lastHeard(buoy), slots, now).state === "ok";
  const schedule = transmitsLabel(buoy);
  return (
    <>
      <section className="sc-bay" aria-labelledby="buoy-latest-title">
        <div className="sc-bay__head">
          <h2 className="sc-bay__title" id="buoy-latest-title">Last 7 days</h2>
          <Link className="sc-link sc-link--go" href={`/readings/?buoy=${buoy.buoy_id}`}>All readings <span className="sc-link__arrow" aria-hidden="true">→</span></Link>
        </div>
        <Latest buoy={buoy} now={now} />
      </section>
      <section className="sc-bay" aria-labelledby="buoy-setup-title">
        <h2 className="sc-bay__title" id="buoy-setup-title">Setup</h2>
        <dl className="sc-buoy__facts">
          <Fact label="Next packet">{next === null ? "Not scheduled" : onTime ? utcClock(next) : <>{utcClock(next)} <span className="sc-help">(expected)</span></>}</Fact>
          <Fact label="Schedule">{schedule.main} <span className="sc-help">({schedule.sub})</span></Fact>
          <Fact label="Settings"><span className={`sc-badge sc-badge--${buoy.settings_state}`}>{SETTINGS_WORD[buoy.settings_state] ?? buoy.settings_state}</span></Fact>
          <Fact label="Site MMM">{buoy.mmm_c === null || buoy.mmm_c === undefined ? "Not set" : `${buoy.mmm_c.toFixed(2)} °C`}</Fact>
        </dl>
      </section>
    </>
  );
}

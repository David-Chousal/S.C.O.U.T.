"use client";

import { useCallback } from "react";
import { AlertChip, AlertLegend, BuoyHeatCharts } from "@/components/dashboard/heat-stress-bay";
import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { HeatStressSettings } from "@/components/settings/heat-stress-settings";
import { api } from "@/lib/api/client";
import type { Buoy, BuoyHeatStress } from "@/lib/api/types";
import { dayMonth } from "@/lib/format";
import { useApi } from "@/lib/use-api";

function Now({ heat }: { heat: BuoyHeatStress }) {
  if (!heat.current) return <p className="sc-help">{heat.note}</p>;
  const { alert, dhw, sst, day } = heat.current;
  return (
    <>
      <dl className="sc-readings-latest sc-buoy__heat">
        <div><dt className="sc-tag">Alert level</dt><dd><AlertChip alert={alert} /></dd></div>
        <div><dt className="sc-tag">Degree Heating Weeks</dt><dd>{dhw.toFixed(1)}<small>°C-weeks</small></dd></div>
        <div><dt className="sc-tag">Daily mean, {dayMonth(Date.parse(`${day}T00:00:00Z`))}</dt><dd>{sst === null ? <span className="sc-help">No data</span> : <>{sst.toFixed(2)}<small>°C</small></>}</dd></div>
        <div><dt className="sc-tag">Bleaching threshold</dt><dd>{heat.threshold_c === null ? <span className="sc-help">No MMM</span> : <>{heat.threshold_c.toFixed(2)}<small>°C</small></>}</dd></div>
      </dl>
      <BuoyHeatCharts buoy={heat} />
      <AlertLegend />
    </>
  );
}

interface HeatTabProps { buoy: Buoy; canEdit: boolean; onSaved: () => void }

/** A buoy's Heat stress tab: where it stands now, then the position and MMM the numbers rest on.
 * Without an MMM there is nothing to show, so the setup leads. */
export function HeatTab({ buoy, canEdit, onSaved }: HeatTabProps) {
  const hasMmm = buoy.mmm_c !== null && buoy.mmm_c !== undefined;
  const { data, error, reload } = useApi(useCallback(() => (hasMmm ? api.heatStress() : Promise.resolve(null)), [hasMmm]));
  const heat = data?.buoys.find((b) => b.buoy_id === buoy.buoy_id);
  return (
    <>
      {hasMmm && (
        <section className="sc-bay" aria-label="Heat stress now">
          {heat ? <Now heat={heat} /> : error ? <LoadFailure error={error} onRetry={reload} />
            : data ? <p className="sc-help">No heat stress has been worked out for this buoy yet.</p> : <DelayedSkeleton rows={4} label="Working out heat stress" />}
        </section>
      )}
      <HeatStressSettings buoy={buoy} canEdit={canEdit} onSaved={onSaved} />
    </>
  );
}

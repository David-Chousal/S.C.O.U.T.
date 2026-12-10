"use client";

import { Select } from "@/components/ui/select";
import type { Buoy } from "@/lib/api/types";
import { BAY_KINDS, DASHBOARD_VARIABLES, isOnBoard, type BayConfig } from "@/lib/dashboard/layout";
import { variableLabel } from "@/lib/variables";

interface BayChoicesProps {
  bay: BayConfig;
  /** Every bay on the board, so a choice never makes a copy of another bay. */
  bays: BayConfig[];
  name: string;
  buoys: Pick<Buoy, "buoy_id" | "label">[];
  onChange: (options: { buoy?: number; variable?: string }) => void;
}

/** In Customize, a readout, trend or latest-readings bay picks its buoy and metric in its own
 * header, so the palette can add it with defaults and stay a list of names. */
export function BayChoices({ bay, bays, name, buoys, onChange }: BayChoicesProps) {
  const info = BAY_KINDS[bay.kind];
  if (!info.buoy && !info.variable) return null;
  const others = bays.filter((entry) => entry.id !== bay.id);
  const free = (options: { buoy?: number; variable?: string }) => !isOnBoard(others, { kind: bay.kind, buoy: bay.buoy, variable: bay.variable, ...options });
  return (
    <span className="sc-edit-card__choices">
      {info.buoy && bay.buoy !== undefined && (
        <Select aria-label={`${name} buoy`} value={bay.buoy} onChange={(buoy) => onChange({ buoy })}
          options={buoys.filter((b) => free({ buoy: b.buoy_id })).map((b) => ({ value: b.buoy_id, label: b.label }))} />
      )}
      {info.variable && (
        <Select aria-label={`${name} metric`} value={bay.variable ?? DASHBOARD_VARIABLES[0]} onChange={(variable) => onChange({ variable })}
          options={DASHBOARD_VARIABLES.filter((v) => free({ variable: v })).map((v) => ({ value: v, label: variableLabel(v) }))} />
      )}
    </span>
  );
}

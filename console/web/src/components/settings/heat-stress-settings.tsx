"use client";

import { GUEST_LOCK } from "@/lib/session";
import { useState, type FormEvent } from "react";
import { useToast } from "@/components/feedback/toaster";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { Buoy } from "@/lib/api/types";
import { useWhen } from "@/lib/preferences-context";
import { SettingsRow, SettingsSection } from "./settings-card";

/** A buoy page's Heat stress tab (SCO-314, ADR-0017): a buoy's position and site MMM, the
 * climatology Degree Heating Weeks needs. Look it up from NOAA Coral Reef Watch's 5 km product for
 * the position, or type it in (e.g. off the site's CRW virtual station). Guests see it read-only. */

const text = (value: number | null | undefined) => (value === null || value === undefined ? "" : String(value));
// The Worker's accepted MMM range (worker/mmm.js MMM_RANGE_C).
const MMM_RANGE_C = [10, 35] as const;

/** A typed number, or null when blank, or NaN when it is not a number (e.g. "27,6"). */
function parsed(value: string): number | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : Number(trimmed);
}

type Position = { latitude: number | null; longitude: number | null };

/** Both coordinates, or neither, each a number in range; otherwise a sentence saying what is wrong. */
export function positionOf(latitude: string, longitude: string): Position | string {
  const lat = parsed(latitude);
  const lon = parsed(longitude);
  if ((lat === null) !== (lon === null)) return "Give both latitude and longitude, or neither.";
  if (lat !== null && !(Number.isFinite(lat) && lat >= -90 && lat <= 90)) return "Latitude is a number from −90 to 90 (south is negative).";
  if (lon !== null && !(Number.isFinite(lon) && lon >= -180 && lon <= 180)) return "Longitude is a number from −180 to 180 (west is negative).";
  return { latitude: lat, longitude: lon };
}

/** The MMM as a number in range, or a sentence saying what is wrong. Null is kept for Clear MMM. */
export function mmmOf(value: string): number | string {
  const mmm = parsed(value);
  if (mmm === null || !Number.isFinite(mmm) || mmm < MMM_RANGE_C[0] || mmm > MMM_RANGE_C[1]) {
    return `Give the MMM as a number in °C, ${MMM_RANGE_C[0]}–${MMM_RANGE_C[1]} (use a point, e.g. 27.6).`;
  }
  return mmm;
}

function currentLine(buoy: Buoy, when: (ms: number) => string): string {
  if (buoy.mmm_c === null || buoy.mmm_c === undefined) return "No MMM set, so there is no heat stress for this buoy yet. Give its position and look the MMM up.";
  const from = buoy.mmm_source === "noaa_crw_5km"
    ? `looked up from NOAA CRW's 5 km product (cell ${text(buoy.mmm_cell_lat)}, ${text(buoy.mmm_cell_lon)})`
    : "entered by hand";
  const by = buoy.mmm_set_by ? ` by ${buoy.mmm_set_by}` : "";
  return `MMM ${buoy.mmm_c.toFixed(2)} °C, ${from}${by}${buoy.mmm_set_at ? `, ${when(buoy.mmm_set_at)}` : ""}. Bleaching threshold ${(buoy.mmm_c + 1).toFixed(2)} °C.`;
}

export function HeatStressSettings({ buoy, canEdit, onSaved }: { buoy: Buoy; canEdit: boolean; onSaved: () => void }) {
  const { show } = useToast();
  const when = useWhen();
  const [latitude, setLatitude] = useState(text(buoy.latitude));
  const [longitude, setLongitude] = useState(text(buoy.longitude));
  const [mmm, setMmm] = useState(text(buoy.mmm_c));
  const [busy, setBusy] = useState(false);
  const id = `buoy-${buoy.buoy_id}-heat`;

  async function run(action: () => Promise<unknown>, done: string, failed: string) {
    setBusy(true);
    try {
      await action();
      show({ tone: "ok", title: done });
      onSaved();
    } catch (failure) {
      show({ tone: "failed", title: failed, detail: failure instanceof Error ? failure.message : undefined });
    } finally {
      setBusy(false);
    }
  }

  function lookUp() {
    const position = positionOf(latitude, longitude);
    if (typeof position === "string" || position.latitude === null || position.longitude === null) {
      show({ tone: "failed", title: "Not looked up", detail: typeof position === "string" ? position : "Give the buoy's latitude and longitude first." });
      return;
    }
    const at = { lookup: true as const, latitude: position.latitude, longitude: position.longitude };
    void run(() => api.setMmm(buoy.buoy_id, at), `Looked up ${buoy.label}'s MMM from NOAA Coral Reef Watch`, "MMM not looked up");
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const position = positionOf(latitude, longitude);
    const value = mmmOf(mmm);
    const problem = typeof position === "string" ? position : typeof value === "string" ? value : null;
    if (problem !== null || typeof position === "string" || typeof value === "string") {
      show({ tone: "failed", title: "MMM not saved", detail: problem ?? undefined });
      return;
    }
    void run(() => api.setMmm(buoy.buoy_id, { mmm_c: value, ...position }), `Saved ${buoy.label}'s MMM`, "MMM not saved");
  }

  const locked = canEdit ? undefined : GUEST_LOCK;
  const field = (name: string, value: string, set: (value: string) => void, placeholder: string) => (
    <input id={`${id}-${name}`} className="sc-input sc-num" inputMode="decimal" value={value} disabled={busy} placeholder={placeholder}
      aria-describedby={`${id}-${name}-help`} onChange={(event) => set(event.target.value)} />
  );
  return (
    <form onSubmit={save} aria-label={`${buoy.label} position and MMM`}>
      <SettingsSection title="Position and MMM" about={currentLine(buoy, when)}>
        <SettingsRow title="Latitude" htmlFor={`${id}-lat`} help="Degrees north; south is negative.">{field("lat", latitude, setLatitude, "e.g. 21.46")}</SettingsRow>
        <SettingsRow title="Longitude" htmlFor={`${id}-lon`} help="Degrees east; west is negative.">{field("lon", longitude, setLongitude, "e.g. −157.79")}</SettingsRow>
        <SettingsRow title="MMM (°C)" htmlFor={`${id}-mmm`} help="The site's mean sea temperature in its warmest month. Bleaching stress builds above MMM + 1 °C.">
          {field("mmm", mmm, setMmm, "Look up, or type it")}
        </SettingsRow>
        <div className="sc-setcard__more">
          <Key disabled={busy || buoy.mmm_c === null || buoy.mmm_c === undefined} locked={locked}
            onClick={() => void run(() => api.setMmm(buoy.buoy_id, { mmm_c: null }), `Cleared ${buoy.label}'s MMM`, "MMM not cleared")}>Clear MMM</Key>
          <Key type="submit" disabled={busy || mmm.trim() === ""} locked={locked}>Save MMM by hand</Key>
          <Key variant="primary" disabled={busy} locked={locked} onClick={lookUp}>Look up from NOAA</Key>
        </div>
      </SettingsSection>
    </form>
  );
}

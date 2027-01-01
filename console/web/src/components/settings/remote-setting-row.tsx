"use client";

import { useState } from "react";
import { Select } from "@/components/ui/select";
import type { RemoteSetting } from "@/lib/api/types";
import { SettingsRow } from "./settings-card";

/** Words for the page where the firmware's own (worker/buoy-config.json) read like a datasheet. */
const COPY: Record<string, { label?: string; help?: string }> = {
  critical_mv: { help: "Below this it only logs temperature. At least 0.05 V under the conserve voltage." },
  conserve_every: { label: "Packets while conserving", help: "How many of its usual packets the buoy still sends." },
  humidity_alert_pct: { help: "A reading at or above this is flagged as a possible leak." },
};
const EVERY: Record<number, string> = { 1: "Every packet", 2: "Every 2nd packet", 3: "Every 3rd packet" };

export const labelOf = (spec: RemoteSetting) => COPY[spec.key]?.label ?? spec.label;

/** Every value a setting allows, when there are few enough to list. */
export function optionsOf(spec: RemoteSetting): number[] | null {
  if (spec.choices) return spec.choices;
  const count = Math.floor((spec.max! - spec.min!) / spec.step!) + 1;
  return count <= 12 ? Array.from({ length: count }, (_, i) => spec.min! + i * spec.step!) : null;
}

/** The firmware keeps battery thresholds in millivolts; the console reads and writes volts. */
function shownIn(spec: RemoteSetting): { unit: string; scale: number; digits: number } {
  return spec.unit === "mV" ? { unit: "V", scale: 1000, digits: 2 } : { unit: spec.unit, scale: 1, digits: 0 };
}

export function display(spec: RemoteSetting, value: number): string {
  if (spec.key === "audio_clip_s" && value === 0) return "Off";
  if (spec.key === "slot_phase_h") return value === 0 ? "No shift" : `${value} h later`;
  if (spec.key === "conserve_every") return EVERY[value] ?? `Every ${value}th packet`;
  const { unit, scale, digits } = shownIn(spec);
  return `${(value / scale).toFixed(digits)}${unit ? ` ${unit}` : ""}`;
}

interface NumberFieldProps { id: string; spec: RemoteSetting; value: number; onChange: (value: number) => void }

/** A number with its unit inside the box. What was typed stays as typed ("3.") until it means another value. */
function NumberField({ id, spec, value, onChange }: NumberFieldProps) {
  const { unit, scale, digits } = shownIn(spec);
  const stored = (text: string) => Math.round(Number(text) * scale);
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <span className="sc-input-wrap sc-input-wrap--unit">
      <input id={id} className="sc-input" type="number" inputMode="decimal" required min={spec.min! / scale} max={spec.max! / scale} step={spec.step! / scale}
        value={typed !== null && stored(typed) === value ? typed : (value / scale).toFixed(digits)} aria-describedby={`${id}-help`}
        onChange={(event) => { setTyped(event.target.value); onChange(stored(event.target.value)); }} />
      {unit && <span className="sc-input-wrap__end" aria-hidden="true">{unit}</span>}
    </span>
  );
}

interface RemoteSettingRowProps {
  spec: RemoteSetting;
  buoyId: number;
  value: number;
  requested: boolean;
  /** A line that follows the value: battery life for the transmit count. */
  extra?: string;
  onChange: (value: number) => void;
}

/** One remote setting: what it does, its default, and its control. */
export function RemoteSettingRow({ spec, buoyId, value, requested, extra, onChange }: RemoteSettingRowProps) {
  const id = `buoy-${buoyId}-${spec.key}`;
  const options = optionsOf(spec);
  const usual = display(spec, spec.default);
  // Shown, not hover-only: touch has no hover, and this is where non-software readers learn what a setting does (SE6).
  const help = `${COPY[spec.key]?.help ?? spec.help}${extra ? ` ${extra}` : ""} Default ${usual[0].toLowerCase()}${usual.slice(1)}${requested ? ", requested" : ""}.`;
  return (
    <SettingsRow title={labelOf(spec)} htmlFor={id} help={help}>
      {options
        ? <Select id={id} value={value} aria-describedby={`${id}-help`} onChange={onChange} options={options.map((option) => ({ value: option, label: display(spec, option) }))} />
        : <NumberField id={id} spec={spec} value={value} onChange={onChange} />}
    </SettingsRow>
  );
}

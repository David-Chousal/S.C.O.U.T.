"use client";

import { useState, type FormEvent } from "react";
import { customRange, parseCustom, RANGES, rangeOption, type RangeId } from "@/lib/dashboard/range";
import { Key } from "./key";
import { Select } from "./select";

const CUSTOM = "custom" as const;
const PRESETS = RANGES.map((r) => ({ value: r.id as string, label: r.phrase[0].toUpperCase() + r.phrase.slice(1) }));
const today = () => new Date().toISOString().slice(0, 10);

interface RangeSelectProps {
  value: RangeId;
  onChange: (range: RangeId) => void;
}

/** The time range as one compact filter ("Last 7 days"), the same on every page that has one.
 * "Custom dates…" opens two day fields under it; Apply sets whole UTC days. */
export function RangeSelect({ value, onChange }: RangeSelectProps) {
  const custom = parseCustom(value);
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(custom?.from ?? "");
  const [to, setTo] = useState(custom?.to ?? today());
  const options = [...PRESETS, { value: CUSTOM, label: custom ? rangeOption(value).label : "Custom dates…" }];
  const valid = Boolean(parseCustom(customRange(from, to)));

  function pick(next: string) {
    if (next === CUSTOM) return setOpen(true);
    setOpen(false);
    onChange(next as RangeId);
  }

  function apply(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    setOpen(false);
    onChange(customRange(from, to));
  }

  return (
    <span className="sc-range-select">
      <Select aria-label="Time range" variant="filter" icon="calendar" value={custom ? CUSTOM : value} options={options} onChange={pick} />
      {open && (
        <form className="sc-range-select__custom" aria-label="Custom dates" onSubmit={apply}>
          <label><span className="sc-help">From</span>
            <input className="sc-input" type="date" value={from} max={to || today()} onChange={(e) => setFrom(e.target.value)} required /></label>
          <label><span className="sc-help">To</span>
            <input className="sc-input" type="date" value={to} min={from} max={today()} onChange={(e) => setTo(e.target.value)} required /></label>
          <span className="sc-row">
            <Key size="sm" onClick={() => setOpen(false)}>Cancel</Key>
            <button type="submit" className="sc-key sc-key--sm sc-key--primary" disabled={!valid}>Apply</button>
          </span>
        </form>
      )}
    </span>
  );
}

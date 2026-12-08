"use client";

import { RANGES, type RangeId } from "@/lib/dashboard/range";
import { Select } from "./select";

const OPTIONS = RANGES.map((r) => ({ value: r.id, label: r.phrase[0].toUpperCase() + r.phrase.slice(1) }));

interface RangeSelectProps {
  value: RangeId;
  onChange: (range: RangeId) => void;
}

/** The time range as one compact filter ("Last 7 days"), the same on every page that has one. */
export function RangeSelect({ value, onChange }: RangeSelectProps) {
  return <Select aria-label="Time range" variant="filter" icon="calendar" value={value} options={OPTIONS} onChange={onChange} />;
}

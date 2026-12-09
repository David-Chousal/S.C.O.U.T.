"use client";

import { customRange, DEFAULT_RANGE, parseCustom, RANGES, rangeOption, type RangeId } from "@/lib/dashboard/range";
import { TIME_SCALES, type TimeScale } from "@/lib/dashboard/time-scale";
import { RangePicker } from "./range-picker";

const PRESETS = RANGES.map((r) => ({ value: r.id as string, label: r.phrase[0].toUpperCase() + r.phrase.slice(1) }));

interface RangeSelectProps {
  value: RangeId;
  onChange: (range: RangeId) => void;
  /** Where the page draws charts: the time scale, shown under the presets. */
  scale?: TimeScale;
  onScale?: (scale: TimeScale) => void;
}

/** The time range as one compact filter ("Last 7 days"), the same on every page that has one:
 * presets, or whole UTC days picked on the calendar. */
export function RangeSelect({ value, onChange, scale, onScale }: RangeSelectProps) {
  const custom = parseCustom(value);
  return (
    <RangePicker label="Time range" presets={PRESETS} preset={custom ? null : value} custom={custom}
      customLabel={custom ? rangeOption(value).label : undefined} resetTo={DEFAULT_RANGE}
      onPreset={(next) => onChange(next as RangeId)} onCustom={(from, to) => onChange(customRange(from, to))}
      scale={scale && onScale ? { value: scale, options: TIME_SCALES, onChange: (next) => onScale(next as TimeScale) } : undefined} />
  );
}

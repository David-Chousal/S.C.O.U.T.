// The field log (SCO-344): the kinds of work people do to a buoy, and which entries fall on a chart.

import type { FieldLogEntry, FieldLogKind } from "./api/types";

/** Every kind, in the order the form offers them (worker/field-log.js checks the same list). */
export const FIELD_LOG_KIND_LABEL: Record<FieldLogKind, string> = {
  inspected: "Inspected", cleaned: "Cleaned", sd_swapped: "SD card swapped", sensor_replaced: "Sensor replaced",
  reference_reading: "Reference reading taken", deployed: "Deployed", retrieved: "Retrieved", anchor_moved: "Anchor moved", other: "Other work",
};

export const FIELD_LOG_KINDS = Object.keys(FIELD_LOG_KIND_LABEL) as FieldLogKind[];
export const MAX_NOTE = 2000;
export const MAX_PHOTOS = 6;

/** A kind in words; one this version does not know is shown as it came. */
export const kindLabel = (kind: string): string => FIELD_LOG_KIND_LABEL[kind as FieldLogKind] ?? kind;

const pad = (n: number) => String(n).padStart(2, "0");

/** A time as `<input type="datetime-local">` holds it: this device's zone, to the minute. */
export function toLocalInput(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** The input's value as Unix ms, or null while it is empty or half typed. */
export function fromLocalInput(value: string): number | null {
  const ms = value ? new Date(value).getTime() : NaN;
  return Number.isFinite(ms) ? ms : null;
}

/** One entry on a chart, with its buoy's name. */
export interface LogMark { id: string; at: number; buoyId: number; text: string }

interface MarkRange { buoys: readonly { buoy_id: number; label: string }[]; from: number; to: number }

/** The entries of the charted buoys inside the charted time, oldest first. */
export function marksFor(entries: readonly FieldLogEntry[], { buoys, from, to }: MarkRange): LogMark[] {
  return entries
    .filter((entry) => entry.happened_at >= from && entry.happened_at <= to)
    .flatMap((entry) => {
      const buoy = buoys.find((b) => b.buoy_id === entry.buoy_id);
      return buoy ? [{ id: entry.id, at: entry.happened_at, buoyId: buoy.buoy_id, text: `${buoy.label}: ${kindLabel(entry.kind)}` }] : [];
    })
    .sort((a, b) => a.at - b.at);
}

/** The marks under the pointer: within about one hundredth of the chart's width. */
export function marksNear(marks: readonly LogMark[], t: number, span: number): LogMark[] {
  return marks.filter((mark) => Math.abs(mark.at - t) <= span / 100);
}

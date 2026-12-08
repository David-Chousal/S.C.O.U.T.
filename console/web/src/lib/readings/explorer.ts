// The Readings page as an explorer (audit 1, RD1): pages back through a range, marks each value
// with its QC flag, and writes what is loaded as CSV.

import type { Reading } from "@/lib/api/types";
import { profileFor } from "@/lib/dashboard/metric-profiles";
import { qualityControl, type QcFlag } from "@/lib/dashboard/qc";

export const rowKey = (row: Reading): string => `${row.timestamp_utc}|${row.record_seq}`;

const newestFirst = (a: Reading, b: Reading) =>
  b.timestamp_utc.localeCompare(a.timestamp_utc) || Number(b.record_seq) - Number(a.record_seq);

/** The `to` bound for the next page: one second before the oldest row loaded. */
export function olderBound(rows: readonly Reading[]): string {
  const oldest = Math.min(...rows.map((r) => Date.parse(r.timestamp_utc)));
  return new Date(oldest - 1000).toISOString().slice(0, 19) + "Z";
}

/** Rows already shown plus a new page, newest first, each reading once. */
export function mergePage(rows: readonly Reading[], page: readonly Reading[]): Reading[] {
  const byKey = new Map([...rows, ...page].map((r) => [rowKey(r), r]));
  return [...byKey.values()].sort(newestFirst);
}

const cell = (value: string | undefined): string => {
  const text = value ?? "";
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** CSV of the loaded readings, oldest first, times in ISO 8601 as the copy guide says for files. */
export function readingsCsv(rows: readonly Reading[], columns: readonly string[]): string {
  const header = ["timestamp_utc", "record_seq", ...columns, "flags"];
  const lines = [...rows].sort((a, b) => newestFirst(b, a)).map((r) => header.map((key) => cell(r[key])).join(","));
  return [header.join(","), ...lines].map((line) => `${line}\r\n`).join("");
}

export type QcMarks = Map<string, Partial<Record<string, QcFlag>>>;

/** The QC flag of every value that did not pass, by row and column; a passing value has no mark. */
export function qcMarks(rows: readonly Reading[], columns: readonly string[]): QcMarks {
  const marks: QcMarks = new Map();
  const oldestFirst = [...rows].sort((a, b) => newestFirst(b, a));
  for (const column of columns) {
    const measured = oldestFirst.filter((r) => r[column] !== undefined && r[column].trim() !== "" && Number.isFinite(Number(r[column])));
    const points = measured.map((r) => ({ t: Date.parse(r.timestamp_utc), v: Number(r[column]) }));
    const { flags } = qualityControl(points, profileFor(column));
    flags.forEach((flag, i) => {
      if (flag.code === 1) return;
      const key = rowKey(measured[i]);
      marks.set(key, { ...marks.get(key), [column]: flag });
    });
  }
  return marks;
}

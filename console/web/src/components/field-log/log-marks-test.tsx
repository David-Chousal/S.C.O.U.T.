import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { DayChart } from "@/components/dashboard/day-chart";
import { TraceBay } from "@/components/dashboard/trace-bay";
import type { FieldLogEntry } from "@/lib/api/types";
import { FieldLogContext } from "./log-marks";

const NOW = Date.parse("2027-02-10T00:00:00Z");
const DAY = 24 * 3600 * 1000;
const BUOY = { buoy_id: 1, label: "Reef north" };
const entry = (id: string, buoy: number, at: number): FieldLogEntry =>
  ({ id, buoy_id: buoy, kind: "cleaned", happened_at: at, note: "", author: "John", photos: [], created_at: at, updated_at: at });
const ENTRIES = [entry("in", 1, NOW - 2 * DAY), entry("too old", 1, NOW - 30 * DAY), entry("another buoy", 2, NOW - DAY)];
const READINGS = { 1: [3, 2, 1].map((d) => ({ timestamp_utc: new Date(NOW - d * DAY).toISOString(), record_seq: String(d), temp_c: "25" })) };
const trace = <TraceBay buoys={[BUOY]} readings={READINGS} variable="temp_c" from={NOW - 7 * DAY} now={NOW} phrase="last 7 days" />;

test("a chart marks the work done on its buoys in its range, and links to the log", () => {
  render(<FieldLogContext value={ENTRIES}>{trace}</FieldLogContext>);
  expect(screen.getAllByTestId("log-mark")).toHaveLength(1);
  expect(screen.getByRole("link", { name: "Reef north: Cleaned, 8 Feb 2027 00:00 UTC" }).getAttribute("href")).toMatch(/buoy=1&tab=log$/);
});

test("without a field log the chart draws as before", () => {
  render(trace);
  expect(screen.queryAllByTestId("log-mark")).toHaveLength(0);
  expect(screen.queryByText("Field log")).toBeNull();
});

test("the heat stress charts mark their buoy's work too", () => {
  const points = [3, 2, 1].map((d) => ({ day: new Date(NOW - d * DAY).toISOString().slice(0, 10), value: 25 }));
  render(<FieldLogContext value={ENTRIES}><DayChart buoy={BUOY} points={points} label="Daily mean" unit="°C" color="red" references={[]} digits={1} ariaLabel="t" /></FieldLogContext>);
  expect(screen.getAllByTestId("log-mark")).toHaveLength(1);
});

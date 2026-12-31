import { expect, test } from "vitest";
import { draftOfPreset, inputOf } from "./alert-draft";

const CATALOG = { metrics: [{ key: "battery_v", label: "Battery", unit: "V" }], flags: [] };

test("a shore station alert watches every station, whatever buoy was picked before", () => {
  const draft = draftOfPreset({ id: "station-offline", label: "Shore station offline", kind: "station", metric: null, op: null, value: 2, source: "" }, CATALOG);
  expect(inputOf({ ...draft, buoy: 1 })).toEqual({ buoy_id: null, remind_hours: null, kind: "station", metric: null, op: null, value: 2 });
  expect(inputOf({ ...draft, value: "" })).toBe("Give the number of hours offline.");
});

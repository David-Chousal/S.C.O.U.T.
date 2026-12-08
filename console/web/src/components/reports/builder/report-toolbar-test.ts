import { describe, expect, test } from "vitest";
import { settingsSummary } from "./report-toolbar";

const BUOYS = [{ buoy_id: 1, label: "SCOUT-01" }, { buoy_id: 2, label: "SCOUT-02" }, { buoy_id: 3, label: "SCOUT-03" }];

describe("settingsSummary (RP1)", () => {
  test("names the buoys, range, zone and paper on one line", () => {
    expect(settingsSummary(BUOYS, { buoys: [1], range: { preset: "7d", from: "", to: "" }, zone: "utc" }, "letter-portrait"))
      .toBe("SCOUT-01 · Last 7 days · UTC · Letter, portrait");
  });
  test("counts buoys past two, and spells out a custom range", () => {
    expect(settingsSummary(BUOYS, { buoys: [1, 2, 3], range: { preset: "custom", from: "2026-11-01", to: "2026-11-05" }, zone: "local" }, "a4-landscape"))
      .toBe("3 buoys · 2026-11-01 to 2026-11-05 · Local · A4, landscape");
  });
});

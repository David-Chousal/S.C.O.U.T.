import { describe, expect, test } from "vitest";
import { bucketKey, bucketPoints, gapFor, scaleAnalysis, scaleFromSearch } from "./time-scale";

const t = (iso: string) => Date.parse(iso);

describe("time scale", () => {
  test("weeks start on Sunday, months and years on their first day, all in UTC", () => {
    expect(bucketKey(t("2026-12-09T15:00:00Z"), "week")).toBe(t("2026-12-06T00:00:00Z"));
    expect(bucketKey(t("2026-12-09T15:00:00Z"), "month")).toBe(t("2026-12-01T00:00:00Z"));
    expect(bucketKey(t("2026-12-09T15:00:00Z"), "year")).toBe(t("2026-01-01T00:00:00Z"));
  });

  test("a bucket becomes one point at its readings' mean time and value", () => {
    const points = [{ t: t("2026-12-08T06:00:00Z"), v: 20 }, { t: t("2026-12-08T18:00:00Z"), v: 22 }, { t: t("2026-12-09T06:00:00Z"), v: 30 }];
    expect(bucketPoints(points, "day")).toEqual([{ t: t("2026-12-08T12:00:00Z"), v: 21 }, { t: t("2026-12-09T06:00:00Z"), v: 30 }]);
    expect(bucketPoints(points, "raw")).toEqual(points);
  });

  test("a scaled analysis leaves out failed readings and keeps its other numbers", () => {
    const analysis = { points: [{ t: 0, v: 1 }, { t: 1, v: 99 }], qc: { flags: [{ code: 1 as const, tests: [] }, { code: 4 as const, tests: [] }], byTest: {}, pass: 1, suspect: 0, fail: 1 }, digits: 2 };
    const scaled = scaleAnalysis(analysis, "day");
    expect(scaled.points).toEqual([{ t: 0, v: 1 }]);
    expect(scaled.qc.fail).toBe(1);
    expect(scaled.digits).toBe(2);
  });

  test("coarser scales lift the pen only across a missing bucket, and the address names a scale", () => {
    expect(gapFor("week")).toBeGreaterThan(gapFor("day"));
    expect(scaleFromSearch("?scale=month")).toBe("month");
    expect(scaleFromSearch("?scale=hourly")).toBeNull();
  });
});

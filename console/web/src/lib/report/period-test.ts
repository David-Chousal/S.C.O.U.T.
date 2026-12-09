import { describe, expect, test } from "vitest";
import { periodMismatch } from "./period";

const range = (preset: string, from = "", to = "") => ({ preset, from, to }) as Parameters<typeof periodMismatch>[1];

describe("periodMismatch (P2-55)", () => {
  test("a weekly title over 30 days is flagged, in words", () => {
    expect(periodMismatch("Weekly field summary", range("30d"))).toBe("The title says weekly, but this report covers the last 30 days.");
  });
  test("a title that matches its range, or names no period, is fine", () => {
    expect(periodMismatch("Weekly field summary", range("7d"))).toBeNull();
    expect(periodMismatch("Buoy report", range("30d"))).toBeNull();
  });
  test("daily, monthly and yearly titles are checked too", () => {
    expect(periodMismatch("Daily check", range("7d"))).not.toBeNull();
    expect(periodMismatch("Monthly report", range("30d"))).toBeNull();
    expect(periodMismatch("Annual summary", range("1y"))).toBeNull();
  });
  test("custom dates match when their length fits the period", () => {
    expect(periodMismatch("Weekly", range("custom", "2026-11-01", "2026-11-07"))).toBeNull();
    expect(periodMismatch("Weekly", range("custom", "2026-11-01", "2026-11-30"))).toBe("The title says weekly, but this report covers 30 days.");
  });
});

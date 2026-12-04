import { describe, expect, test } from "vitest";
import { lastGap, niceTicks, timeTicks } from "./axes";

const DAY = 24 * 3600 * 1000;
const values = (ticks: { value: number }[]) => ticks.map((t) => t.value);
const labels = (ticks: { label: string }[]) => ticks.map((t) => t.label);

describe("niceTicks", () => {
  test("lands on round numbers, not thirds of the range", () => {
    expect(labels(niceTicks([21.0, 21.81]))).toEqual(["21.0", "21.2", "21.4", "21.6", "21.8", "22.0"]);
  });

  test("covers the whole range, so the axis can start and end on a tick", () => {
    const ticks = values(niceTicks([3.62, 4.07]));
    expect(ticks[0]).toBeLessThanOrEqual(3.62);
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(4.07);
  });

  test("gives three to six ticks", () => {
    for (const domain of [[0, 1], [0, 7], [12, 13.3], [-2, 31], [1000, 1890]] as [number, number][]) {
      const count = niceTicks(domain).length;
      expect(count).toBeGreaterThanOrEqual(3);
      expect(count).toBeLessThanOrEqual(6);
    }
  });

  test("takes a step of 2.5 when a step of 2 would crowd the axis", () => {
    expect(labels(niceTicks([0, 12]))).toEqual(["0.0", "2.5", "5.0", "7.5", "10.0", "12.5"]);
  });

  test("shows as many decimals as the step needs and no more", () => {
    expect(labels(niceTicks([0, 40]))).toEqual(["0", "10", "20", "30", "40"]);
  });

  test("a flat series still gets an axis", () => {
    expect(niceTicks([5, 5]).length).toBeGreaterThanOrEqual(3);
  });
});

describe("timeTicks", () => {
  test("labels days at UTC midnight as day and month", () => {
    const from = Date.UTC(2026, 10, 17, 21, 3);
    const ticks = timeTicks(from, from + 16 * DAY);
    ticks.forEach((t) => expect(new Date(t.value).getUTCHours()).toBe(0));
    expect(ticks[0].label).toMatch(/^\d{1,2} Nov$/);
  });

  test("labels months for spans over 60 days", () => {
    const ticks = timeTicks(Date.UTC(2026, 6, 10), Date.UTC(2026, 11, 3));
    expect(labels(ticks)).toEqual(["Aug", "Sep", "Oct", "Nov", "Dec"]);
  });

  test("names the year when the axis crosses one", () => {
    const ticks = timeTicks(Date.UTC(2025, 10, 10), Date.UTC(2026, 11, 3));
    expect(ticks[0].label).toBe("Dec 2025");
    expect(labels(ticks)).toContain("Jun");
    expect(labels(ticks).filter((l) => l.includes("2026"))).toHaveLength(1);
  });

  test("labels hours inside two days, with the date at midnight", () => {
    const from = Date.UTC(2026, 10, 18, 6);
    const ticks = timeTicks(from, from + DAY);
    expect(labels(ticks)).toContain("19 Nov");
    expect(labels(ticks)).toContain("12:00");
  });

  test("never crowds the axis", () => {
    for (const days of [1, 3, 7, 14, 30, 59, 90, 365]) {
      expect(timeTicks(0, days * DAY).length).toBeLessThanOrEqual(7);
    }
  });
});

describe("lastGap", () => {
  const T = Date.UTC(2026, 10, 18, 21, 3);

  test("finds the silence between the last reading and now", () => {
    expect(lastGap([[{ t: T - DAY }, { t: T }]], T + 15 * DAY)).toEqual({ from: T, to: T + 15 * DAY });
  });

  test("ignores the normal wait between packets", () => {
    expect(lastGap([[{ t: T }]], T + 20 * 3600 * 1000)).toBeNull();
  });

  test("uses the newest reading of any buoy", () => {
    expect(lastGap([[{ t: T - 3 * DAY }], [{ t: T }]], T + 2 * DAY)?.from).toBe(T);
  });

  test("has no gap when nothing was read", () => {
    expect(lastGap([], T)).toBeNull();
  });
});

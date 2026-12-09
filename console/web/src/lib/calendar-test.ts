import { describe, expect, test } from "vitest";
import { addDays, addMonths, dayName, inMonth, monthGrid, ordered, stepMonth } from "./calendar";

describe("calendar", () => {
  test("a month's grid is six whole weeks starting on the Sunday before its first day", () => {
    const grid = monthGrid({ year: 2026, month: 11 });
    expect(grid).toHaveLength(42);
    expect(grid[0]).toBe("2026-11-29");
    expect(grid[2]).toBe("2026-12-01");
    expect(grid[41]).toBe("2027-01-09");
  });

  test("months step across years both ways", () => {
    expect(addMonths({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(addMonths({ year: 2026, month: 0 }, -1)).toEqual({ year: 2025, month: 11 });
  });

  test("the arrows wrap between the first and last years offered", () => {
    expect(stepMonth({ year: 2026, month: 11 }, 1, 2020, 2026)).toEqual({ year: 2020, month: 0 });
    expect(stepMonth({ year: 2020, month: 0 }, -1, 2020, 2026)).toEqual({ year: 2026, month: 11 });
    expect(stepMonth({ year: 2024, month: 11 }, 1, 2020, 2026)).toEqual({ year: 2025, month: 0 });
  });

  test("days step across month ends", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  test("a day knows its month, its order and its name", () => {
    expect(inMonth("2026-11-29", { year: 2026, month: 11 })).toBe(false);
    expect(ordered("2026-12-08", "2026-12-01")).toEqual(["2026-12-01", "2026-12-08"]);
    expect(dayName("2026-12-08")).toBe("Tuesday, 8 December 2026");
  });
});

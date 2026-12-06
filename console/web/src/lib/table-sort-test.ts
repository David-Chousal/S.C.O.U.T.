import { describe, expect, test } from "vitest";
import { nextSort, sortRows } from "./table-sort";

const rows = [{ name: "b", v: "2" }, { name: "a", v: "" }, { name: "c", v: "10" }];

describe("sortRows", () => {
  test("sorts numbers as numbers, not text", () => {
    expect(sortRows(rows, { key: "v", dir: "descending" }, (r, k) => r[k as "v"]).map((r) => r.v)).toEqual(["10", "2", ""]);
  });
  test("keeps blank values last whichever way it sorts", () => {
    expect(sortRows(rows, { key: "v", dir: "ascending" }, (r, k) => r[k as "v"]).map((r) => r.v)).toEqual(["2", "10", ""]);
  });
  test("sorts text alphabetically", () => {
    expect(sortRows(rows, { key: "name", dir: "ascending" }, (r, k) => r[k as "name"]).map((r) => r.name)).toEqual(["a", "b", "c"]);
  });
  test("does not change the rows it was given", () => {
    sortRows(rows, { key: "name", dir: "ascending" }, (r, k) => r[k as "name"]);
    expect(rows[0].name).toBe("b");
  });
});

describe("nextSort", () => {
  test("a new column starts in its natural direction", () => {
    expect(nextSort({ key: "a", dir: "ascending" }, "b", "descending")).toEqual({ key: "b", dir: "descending" });
  });
  test("the same column flips", () => {
    expect(nextSort({ key: "a", dir: "ascending" }, "a")).toEqual({ key: "a", dir: "descending" });
  });
});

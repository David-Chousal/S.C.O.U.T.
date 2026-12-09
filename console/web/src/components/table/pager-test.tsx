import { describe, expect, test } from "vitest";
import { pageWindow } from "./pager";

describe("pageWindow", () => {
  test("shows every page when there are five or fewer", () => {
    expect(pageWindow(0, 3)).toEqual([0, 1, 2]);
  });

  test("centres the current page when there is room", () => {
    expect(pageWindow(5, 10)).toEqual([3, 4, 5, 6, 7]);
  });

  test("stops at the ends instead of running past them", () => {
    expect(pageWindow(0, 10)).toEqual([0, 1, 2, 3, 4]);
    expect(pageWindow(9, 10)).toEqual([5, 6, 7, 8, 9]);
  });
});

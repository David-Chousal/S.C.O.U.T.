import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { PagedRows } from "./paged-table";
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

const show = (count: number, hasMore = false) => render(
  <PagedRows rows={Array.from({ length: count }, (_, i) => i)} noun="buoys" hasMore={hasMore}>{(rows) => <p>{rows.length} shown</p>}</PagedRows>,
);

describe("Pager", () => {
  test("shows only the count when every row fits the smallest page", () => {
    show(3);
    expect(screen.getByText("1–3 of 3 buoys")).toBeDefined();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  test("shows the steps and the page size once there is a second page", () => {
    show(21);
    expect(screen.getByRole("button", { name: "Page 2" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Rows per page" }).textContent).toContain("20");
  });

  test("keeps Next when more rows can be loaded", () => {
    show(20, true);
    expect(screen.getByRole("button", { name: "Next page" }).hasAttribute("disabled")).toBe(false);
  });
});

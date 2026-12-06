import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { SortHeader } from "./sort-header";

describe("SortHeader", () => {
  test("the sorted column says which way it is sorted", () => {
    render(<table><thead><tr><SortHeader column="t" sort={{ key: "t", dir: "descending" }} onSort={() => {}}>Taken</SortHeader></tr></thead></table>);
    expect(screen.getByRole("columnheader").getAttribute("aria-sort")).toBe("descending");
  });
  test("another column carries no aria-sort and sorts on click", () => {
    const onSort = vi.fn();
    render(<table><thead><tr><SortHeader column="v" sort={{ key: "t", dir: "descending" }} onSort={onSort}>Water</SortHeader></tr></thead></table>);
    expect(screen.getByRole("columnheader").hasAttribute("aria-sort")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /Water/ }));
    expect(onSort).toHaveBeenCalledWith("v");
  });
});

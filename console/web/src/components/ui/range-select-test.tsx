import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RangeSelect } from "./range-select";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(Date.parse("2026-11-20T12:00:00Z"));
});
afterEach(() => vi.useRealTimers());

const open = () => userEvent.click(screen.getByRole("button", { name: "Time range" }));

describe("RangeSelect presets", () => {
  test("names the range in words and changes it from the presets, with a check by the current one", async () => {
    const onChange = vi.fn();
    render(<RangeSelect value="7d" onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Time range" }).textContent).toContain("Last 7 days");
    await open();
    expect(screen.getByRole("option", { name: "Last 7 days" }).getAttribute("aria-selected")).toBe("true");
    await userEvent.click(screen.getByRole("option", { name: "Last 90 days" }));
    expect(onChange).toHaveBeenCalledWith("90d");
    expect(screen.queryByRole("dialog", { name: "Time range" })).toBeNull();
  });

  test("Escape closes the picker and returns focus to its key", async () => {
    render(<RangeSelect value="7d" onChange={vi.fn()} />);
    await open();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Time range" })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Time range" }));
  });
});

describe("RangeSelect calendar", () => {
  test("two days picked on the calendar set a custom range, in order whichever is first", async () => {
    const onChange = vi.fn();
    render(<RangeSelect value="7d" onChange={onChange} />);
    await open();
    await userEvent.click(screen.getByRole("button", { name: "Thursday, 5 November 2026" }));
    await userEvent.click(screen.getByRole("button", { name: "Sunday, 1 November 2026" }));
    expect(onChange).toHaveBeenCalledWith("c:2026-11-01:2026-11-05");
  });

  test("days after today cannot be picked", async () => {
    render(<RangeSelect value="7d" onChange={vi.fn()} />);
    await open();
    expect((screen.getByRole("button", { name: "Saturday, 21 November 2026" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Friday, 20 November 2026" }) as HTMLButtonElement).disabled).toBe(false);
  });

  test("a custom range shows its dates on the key and its ends as pressed days", async () => {
    render(<RangeSelect value="c:2026-11-01:2026-11-05" onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Time range" }).textContent).toContain("1 Nov 2026 to 5 Nov 2026");
    await open();
    expect(screen.getByRole("button", { name: "Sunday, 1 November 2026" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Tuesday, 3 November 2026" }).className).toContain("is-in-range");
    expect(within(screen.getByRole("listbox", { name: "Presets" })).queryAllByRole("option", { selected: true })).toHaveLength(0);
  });

  test("the arrows and the month field change the month shown", async () => {
    render(<RangeSelect value="7d" onChange={vi.fn()} />);
    await open();
    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("group", { name: "October 2026" })).toBeDefined();
    await userEvent.selectOptions(screen.getByLabelText("Month"), "March");
    expect(screen.getByRole("group", { name: "March 2026" })).toBeDefined();
  });

  test("arrow keys move between days and across months", async () => {
    render(<RangeSelect value="c:2026-11-01:2026-11-01" onChange={vi.fn()} />);
    await open();
    within(screen.getByRole("group", { name: "November 2026" })).getByRole("button", { name: "Sunday, 1 November 2026" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Saturday, 31 October 2026");
    expect(screen.getByRole("group", { name: "October 2026" })).toBeDefined();
  });

  test("Reset selection goes back to the default range", async () => {
    const onChange = vi.fn();
    render(<RangeSelect value="c:2026-11-01:2026-11-05" onChange={onChange} />);
    await open();
    await userEvent.click(screen.getByRole("button", { name: "Reset selection" }));
    expect(onChange).toHaveBeenCalledWith("7d");
  });
});

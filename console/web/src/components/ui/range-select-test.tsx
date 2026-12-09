import { describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RangeSelect } from "./range-select";

describe("RangeSelect", () => {
  test("names the range in words and changes it from a list", async () => {
    const onChange = vi.fn();
    render(<RangeSelect value="7d" onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: "Time range" });
    expect(trigger.textContent).toContain("Last 7 days");
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("option", { name: "Last 90 days" }));
    expect(onChange).toHaveBeenCalledWith("90d");
  });
});

describe("RangeSelect custom dates", () => {
  test("Custom dates opens two day fields; Apply sets the range", async () => {
    const onChange = vi.fn();
    render(<RangeSelect value="7d" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Time range" }));
    await userEvent.click(screen.getByRole("option", { name: "Custom dates…" }));
    const form = screen.getByRole("form", { name: "Custom dates" });
    fireEvent.change(within(form).getByLabelText("From"), { target: { value: "2026-11-01" } });
    fireEvent.change(within(form).getByLabelText("To"), { target: { value: "2026-11-05" } });
    await userEvent.click(within(form).getByRole("button", { name: "Apply" }));
    expect(onChange).toHaveBeenCalledWith("c:2026-11-01:2026-11-05");
  });

  test("a custom range shows its dates on the key", () => {
    render(<RangeSelect value="c:2026-11-01:2026-11-05" onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Time range" }).textContent).toContain("1 Nov 2026 to 5 Nov 2026");
  });
});

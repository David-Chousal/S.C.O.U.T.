import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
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

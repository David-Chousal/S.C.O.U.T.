import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RangePicker } from "./range-picker";

const PRESETS = [{ value: "a", label: "First" }, { value: "b", label: "Second" }];

describe("RangePicker", () => {
  test("without custom dates it shows the presets only", async () => {
    render(<RangePicker label="Span" presets={PRESETS} preset="a" custom={null} onPreset={vi.fn()} resetTo="a" />);
    await userEvent.click(screen.getByRole("button", { name: "Span" }));
    expect(screen.getAllByRole("option")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Reset selection" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Previous month" })).toBeNull();
  });

  test("arrow keys move through the presets and Enter picks one", async () => {
    const onPreset = vi.fn();
    render(<RangePicker label="Span" presets={PRESETS} preset="a" custom={null} onPreset={onPreset} resetTo="a" />);
    await userEvent.click(screen.getByRole("button", { name: "Span" }));
    expect(document.activeElement).toBe(screen.getByRole("option", { name: "First" }));
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onPreset).toHaveBeenCalledWith("b");
  });
});

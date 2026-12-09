import { describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Segmented } from "./segmented";

const OPTIONS = [{ value: "24h", label: "24 h" }, { value: "7d", label: "7 d" }, { value: "30d", label: "30 d" }] as const;

describe("Segmented", () => {
  test("is a radio group with one tab stop, on the chosen option", () => {
    render(<Segmented label="Time range" options={OPTIONS} value="7d" onChange={() => {}} />);
    expect(screen.getByRole("radiogroup", { name: "Time range" })).toBeDefined();
    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "true", "false"]);
    expect(radios.map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
  });

  test("arrow keys move the choice, Home and End jump to the ends", () => {
    const change = vi.fn();
    render(<Segmented label="Time range" options={OPTIONS} value="7d" onChange={change} />);
    const chosen = screen.getByRole("radio", { name: "7 d" });
    fireEvent.keyDown(chosen, { key: "ArrowRight" });
    fireEvent.keyDown(chosen, { key: "ArrowLeft" });
    fireEvent.keyDown(chosen, { key: "End" });
    fireEvent.keyDown(chosen, { key: "Home" });
    expect(change.mock.calls.map((c) => c[0])).toEqual(["30d", "24h", "30d", "24h"]);
  });
});

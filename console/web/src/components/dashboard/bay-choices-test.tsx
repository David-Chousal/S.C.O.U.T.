import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { BayConfig } from "@/lib/dashboard/layout";
import { BayChoices } from "./bay-choices";

const BUOYS = [{ buoy_id: 1, label: "Reef north" }, { buoy_id: 2, label: "Reef south" }];

describe("BayChoices", () => {
  test("a metric another readout of the same buoy already shows is not offered", async () => {
    const bays: BayConfig[] = [
      { id: "a", kind: "readout", span: 3, buoy: 1, variable: "temp_c" },
      { id: "b", kind: "readout", span: 3, buoy: 1, variable: "battery_v" },
    ];
    render(<BayChoices bay={bays[0]} bays={bays} name="Readout" buoys={BUOYS} onChange={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: /Readout metric/ }));
    const labels = screen.getAllByRole("option").map((option) => option.textContent);
    expect(labels).toContain("Water temperature");
    expect(labels).not.toContain("Battery");
  });

  test("a bay with no buoy or metric shows no pickers", () => {
    const { container } = render(<BayChoices bay={{ id: "h", kind: "health", span: 12 }} bays={[]} name="Fleet status" buoys={BUOYS} onChange={() => {}} />);
    expect(container.textContent).toBe("");
  });
});

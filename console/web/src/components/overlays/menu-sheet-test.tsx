import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RangePicker } from "@/components/ui/range-picker";
import { Select } from "@/components/ui/select";
import { Dialog } from "./dialog";

const OPTIONS = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }];
const scrims = () => [...document.querySelectorAll<HTMLElement>(".sc-scrim--fixed")];

beforeEach(() => vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: () => undefined, removeEventListener: () => undefined })));
afterEach(() => vi.unstubAllGlobals());

describe("On a phone", () => {
  test("a page's dropdown is a sheet that a tap outside closes", async () => {
    render(<Select aria-label="Role" value="a" options={OPTIONS} onChange={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Role" }));
    expect(screen.getByRole("listbox").classList.contains("sc-menu--sheet")).toBe(true);
    fireEvent.click(scrims()[0]);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  test("a dropdown inside a sheet stays a popover, so sheets never stack", async () => {
    render(<Dialog open title="Form" onClose={vi.fn()}><Select aria-label="Role" value="a" options={OPTIONS} onChange={vi.fn()} /></Dialog>);
    await userEvent.click(screen.getByRole("button", { name: "Role" }));
    expect(screen.getByRole("listbox").classList.contains("sc-popover")).toBe(true);
    expect(scrims()).toHaveLength(1);
  });

  test("a date picker inside a sheet opens in place", async () => {
    render(<Dialog open title="Form" onClose={vi.fn()}>
      <RangePicker label="Dates" presets={OPTIONS} preset="a" custom={null} resetTo="a" onPreset={vi.fn()} onCustom={vi.fn()} />
    </Dialog>);
    await userEvent.click(screen.getByRole("button", { name: "Dates" }));
    expect(within(screen.getByRole("dialog", { name: "Form" })).getByRole("listbox", { name: "Presets" })).toBeDefined();
    expect(scrims()).toHaveLength(1);
  });
});

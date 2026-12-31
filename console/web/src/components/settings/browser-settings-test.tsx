import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DEFAULT_PREFERENCES } from "@/lib/preferences";
import { PreferencesContext } from "@/lib/preferences-context";
import { BrowserSettingsPanel } from "./browser-settings";

function renderPanel({ stored = true, reload = vi.fn() } = {}) {
  const update = vi.fn();
  render(
    <PreferencesContext value={{ preferences: DEFAULT_PREFERENCES, update, stored }}><BrowserSettingsPanel reload={reload} /></PreferencesContext>,
  );
  return { update, reload };
}

afterEach(() => window.localStorage.clear());

describe("BrowserSettingsPanel", () => {
  test("theme and time zone use the account menu's names", async () => {
    const { update } = renderPanel();
    await userEvent.click(screen.getByRole("radio", { name: "System" }));
    expect(update).toHaveBeenCalledWith({ theme: "system" });
    await userEvent.click(screen.getByRole("radio", { name: "Local" }));
    expect(update).toHaveBeenCalledWith({ time: "local" });
  });

  test("the shortcuts switch is named and described", async () => {
    const { update } = renderPanel();
    await userEvent.click(screen.getByRole("switch", { name: "Keyboard shortcuts" }));
    expect(update).toHaveBeenCalledWith({ shortcuts: true });
  });

  test("says so when the browser blocks storage", () => {
    renderPanel({ stored: false });
    expect(screen.getByText(/blocking storage/)).toBeDefined();
  });

  test("Reset asks first, clears only how the console looks, then reloads", async () => {
    const settings = ["scout-console-preferences", "scout-console-layout", "scout-console-dashboard-range", "scout-console-dashboard-scale",
      "scout-console-tile-order", "scout-console-tile-sizes"];
    [...settings, "someone-elses-draft"].forEach((key) => window.localStorage.setItem(key, "x"));
    const { reload } = renderPanel();
    await userEvent.click(screen.getByRole("button", { name: "Reset to defaults" }));
    expect(reload).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(settings.map((key) => window.localStorage.getItem(key))).toEqual(settings.map(() => null));
    expect(window.localStorage.getItem("someone-elses-draft")).toBe("x");
    expect(reload).toHaveBeenCalledOnce();
  });
});

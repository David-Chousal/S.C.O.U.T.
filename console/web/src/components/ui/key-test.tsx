import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { DEFAULT_PREFERENCES } from "@/lib/preferences";
import { PreferencesContext } from "@/lib/preferences-context";
import { Key } from "./key";

describe("Key", () => {
  test("prints its keyboard shortcut when shortcuts are on", () => {
    render(<PreferencesContext value={{ preferences: { ...DEFAULT_PREFERENCES, shortcuts: true }, update: () => {}, stored: true }}><Key shortcut="S">Sync now</Key></PreferencesContext>);
    expect(screen.getByRole("button", { name: /Sync now/ }).querySelector("kbd")?.textContent).toBe("S");
  });

  test("shows no keycap while shortcuts are off, so it never promises a key that does nothing", () => {
    render(<Key shortcut="S">Sync now</Key>);
    expect(screen.getByRole("button", { name: /Sync now/ }).querySelector("kbd")).toBeNull();
  });

  test("applies the primary variant class", () => {
    render(<Key variant="primary">Connect</Key>);
    expect(screen.getByRole("button").className).toContain("sc-key--primary");
  });

  test("defaults to type button so it never submits a form by accident", () => {
    render(<Key>Cancel</Key>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("button");
  });
});

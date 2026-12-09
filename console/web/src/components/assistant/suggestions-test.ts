import { describe, expect, test } from "vitest";
import { fredSuggestions } from "./suggestions";

const HOUR = 3600 * 1000;
const now = Date.UTC(2026, 11, 6, 12);

describe("fredSuggestions", () => {
  test("asks about the buoy that has gone silent, by name", () => {
    const prompts = fredSuggestions([{ label: "SCOUT-01", heard: now - 30 * HOUR }, { label: "SCOUT-02", heard: now - HOUR }], now);
    expect(prompts[0]).toBe("Why is SCOUT-01 silent?");
  });
  test("asks about a late buoy when none is silent", () => {
    expect(fredSuggestions([{ label: "SCOUT-02", heard: now - 12 * HOUR }], now)[0]).toBe("When did SCOUT-02 last report?");
  });
  test("with a healthy fleet it asks about the newest readings", () => {
    expect(fredSuggestions([{ label: "SCOUT-02", heard: now - HOUR }], now)[0]).toBe("How is SCOUT-02's water temperature trending?");
  });
  test("always offers three prompts", () => {
    expect(fredSuggestions([], now)).toHaveLength(3);
  });
});

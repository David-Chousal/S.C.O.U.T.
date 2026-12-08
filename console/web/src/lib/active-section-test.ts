import { describe, expect, test } from "vitest";
import { activeSection } from "./active-section";

describe("activeSection", () => {
  const tops = [{ id: "a", top: -400 }, { id: "b", top: 60 }, { id: "c", top: 700 }];
  test("is the last section whose top has passed the reading line", () => {
    expect(activeSection(tops, 120)).toBe("b");
  });
  test("is the first section before any has passed it", () => {
    expect(activeSection([{ id: "a", top: 300 }, { id: "b", top: 900 }], 120)).toBe("a");
  });
});

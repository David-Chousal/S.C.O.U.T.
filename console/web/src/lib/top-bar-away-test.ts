import { describe, expect, test } from "vitest";
import { topBarAway } from "./top-bar-away";

describe("topBarAway (P2-39)", () => {
  test("on a short screen, scrolling down hides the top bar and scrolling up brings it back", () => {
    expect(topBarAway({ lastY: 100, y: 160, height: 450, away: false })).toBe(true);
    expect(topBarAway({ lastY: 160, y: 120, height: 450, away: true })).toBe(false);
  });
  test("a small jiggle keeps it as it was", () => {
    expect(topBarAway({ lastY: 160, y: 162, height: 450, away: true })).toBe(true);
  });
  test("it always shows near the top of the page, and on a screen of normal height", () => {
    expect(topBarAway({ lastY: 10, y: 40, height: 450, away: false })).toBe(false);
    expect(topBarAway({ lastY: 100, y: 400, height: 900, away: false })).toBe(false);
  });
});

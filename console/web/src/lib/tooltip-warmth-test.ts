import { afterEach, describe, expect, test, vi } from "vitest";
import { installTooltipWarmth } from "./tooltip-warmth";

function host() {
  const el = document.createElement("span");
  el.className = "sc-tip-host";
  document.body.appendChild(el);
  return el;
}
const warm = () => document.documentElement.hasAttribute("data-tip-warm");
const over = (el: Element) => el.dispatchEvent(new Event("pointerover", { bubbles: true }));
const out = (el: Element) => el.dispatchEvent(new Event("pointerout", { bubbles: true }));

describe("installTooltipWarmth", () => {
  afterEach(() => { vi.useRealTimers(); document.body.innerHTML = ""; });

  test("the first tooltip waits; the next one within a second shows at once", () => {
    vi.useFakeTimers();
    const stop = installTooltipWarmth(document);
    const [a, b] = [host(), host()];
    over(a);
    expect(warm()).toBe(false);
    vi.advanceTimersByTime(600);
    out(a);
    over(b);
    expect(warm()).toBe(true);
    stop();
  });

  test("cools down after a second away from any tooltip", () => {
    vi.useFakeTimers();
    const stop = installTooltipWarmth(document);
    const [a, b] = [host(), host()];
    over(a);
    vi.advanceTimersByTime(600);
    out(a);
    vi.advanceTimersByTime(1100);
    over(b);
    expect(warm()).toBe(false);
    stop();
  });
});

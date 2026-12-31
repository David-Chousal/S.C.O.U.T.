import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { morph } from "./morph";

const start = vi.fn((update: () => void) => { update(); return { ready: Promise.reject(new Error("skipped")) }; });
const reduced = (matches: boolean) => vi.stubGlobal("matchMedia", () => ({ matches }));

beforeEach(() => { reduced(false); Object.assign(document, { startViewTransition: start }); });
afterEach(() => {
  vi.unstubAllGlobals();
  start.mockClear();
  Reflect.deleteProperty(document, "startViewTransition");
  document.documentElement.removeAttribute("data-reduced-motion");
});

describe("morph", () => {
  test("runs the change once, inside a view transition, and survives a skipped animation", async () => {
    const update = vi.fn();
    morph(update);
    await Promise.resolve();
    expect(start).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
  });

  test("changes at once when the system asks for reduced motion", () => {
    reduced(true);
    const update = vi.fn();
    morph(update);
    expect(start).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledTimes(1);
  });

  test("changes at once when Reduce motion is on in Settings", () => {
    document.documentElement.setAttribute("data-reduced-motion", "");
    const update = vi.fn();
    morph(update);
    expect(start).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledTimes(1);
  });

  test("changes at once in a browser without view transitions", () => {
    Reflect.deleteProperty(document, "startViewTransition");
    const update = vi.fn();
    morph(update);
    expect(update).toHaveBeenCalledTimes(1);
  });
});

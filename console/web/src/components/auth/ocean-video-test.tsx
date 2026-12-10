import { afterEach, describe, expect, test, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { OceanVideo } from "./ocean-video";

/** jsdom has no media playback or matchMedia: stub both, and let a test fire the events a browser would. */
function stubMedia({ reducedMotion = false, wide = true } = {}) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("prefers-reduced-motion") ? reducedMotion : !wide,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  const load = vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => undefined);
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  return { load, play };
}

async function mount() {
  const view = render(<OceanVideo />);
  await act(async () => undefined);
  return view.container.querySelector("video")!;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("OceanVideo", () => {
  test("is muted, loops, decorative, and has no controls of its own", async () => {
    stubMedia();
    const video = await mount();
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.getAttribute("aria-hidden")).toBe("true");
    expect(video.hasAttribute("autoplay")).toBe(false);
    expect(document.querySelector("button")).toBeNull();
  });

  test("on a wide screen, loads the H.264 file at once but plays only when it can play through", async () => {
    const { load, play } = stubMedia();
    const video = await mount();
    expect(video.getAttribute("src")).toBe("/login/ocean.mp4");
    expect(video.getAttribute("preload")).toBe("auto");
    expect(load).toHaveBeenCalledOnce();
    expect(play).not.toHaveBeenCalled();
    await act(async () => { video.dispatchEvent(new Event("canplaythrough")); });
    expect(play).toHaveBeenCalledOnce();
  });

  test("stays hidden over the still until frames are actually playing, then fades in", async () => {
    stubMedia();
    const video = await mount();
    expect(video.classList.contains("is-playing")).toBe(false);
    await act(async () => { video.dispatchEvent(new Event("playing")); });
    expect(video.classList.contains("is-playing")).toBe(true);
  });

  test("fetches nothing on a phone, where the panel is hidden", async () => {
    const { load, play } = stubMedia({ wide: false });
    const video = await mount();
    expect(video.hasAttribute("src")).toBe(false);
    expect(load).not.toHaveBeenCalled();
    expect(play).not.toHaveBeenCalled();
  });

  test("fetches nothing under reduced motion: the still stays", async () => {
    const { load } = stubMedia({ reducedMotion: true });
    const video = await mount();
    expect(video.hasAttribute("src")).toBe(false);
    expect(load).not.toHaveBeenCalled();
  });
});

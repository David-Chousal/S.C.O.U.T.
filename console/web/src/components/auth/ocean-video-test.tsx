import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OceanVideo } from "./ocean-video";

/** jsdom has no media playback or matchMedia: play/pause flip `paused` and fire the events a browser would. */
function stubMedia({ reducedMotion = false, wide = true } = {}) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("prefers-reduced-motion") ? reducedMotion : wide,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
    Object.defineProperty(this, "paused", { value: false, configurable: true });
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) {
    Object.defineProperty(this, "paused", { value: true, configurable: true });
    this.dispatchEvent(new Event("pause"));
  });
  return { play, pause };
}

beforeEach(() => {
  Object.defineProperty(HTMLMediaElement.prototype, "paused", { value: true, configurable: true });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("OceanVideo", () => {
  test("is muted, loops, fetches nothing until asked, and offers AV1 before H.264", () => {
    stubMedia({ wide: false });
    const { container } = render(<OceanVideo />);
    const video = container.querySelector("video")!;
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.getAttribute("preload")).toBe("none");
    expect(video.hasAttribute("autoplay")).toBe(false);
    expect(video.getAttribute("aria-hidden")).toBe("true");
    const types = [...container.querySelectorAll("source")].map((source) => source.getAttribute("type"));
    expect(types).toEqual(['video/webm; codecs="av01.0.04M.08"', "video/mp4"]);
  });

  test("plays when the panel is on screen and the reader allows motion", async () => {
    const { play } = stubMedia();
    render(<OceanVideo />);
    await act(async () => undefined);
    expect(play).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Pause background video" })).toBeDefined();
  });

  test("stays on its still under reduced motion, with a key to play it", async () => {
    const { play } = stubMedia({ reducedMotion: true });
    render(<OceanVideo />);
    await act(async () => undefined);
    expect(play).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Play background video" }));
    expect(play).toHaveBeenCalledOnce();
  });

  test("never starts on a phone, where the panel is hidden", async () => {
    const { play } = stubMedia({ wide: false });
    render(<OceanVideo />);
    await act(async () => undefined);
    expect(play).not.toHaveBeenCalled();
  });

  test("the key pauses and resumes it", async () => {
    const { pause, play } = stubMedia();
    render(<OceanVideo />);
    await act(async () => undefined);
    await userEvent.click(screen.getByRole("button", { name: "Pause background video" }));
    expect(pause).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Play background video" }));
    expect(play).toHaveBeenCalledTimes(2);
  });
});

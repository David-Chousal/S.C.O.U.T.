"use client";

import { useEffect, useRef, useState } from "react";
import { PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";

const STILL_QUERY = "(prefers-reduced-motion: reduce)";
const SOURCE = "/login/ocean.mp4";

/** The sign-in page's looping ocean, behind the brand copy (encoded by scripts/build-login-video.py).
 * Muted, decorative and without controls (David, 2026-12-10). The panel's still, the video's own first
 * frame, is a CSS background in login.css, so the page is complete at once. The video loads from
 * script only when the panel shows and the reader allows motion (a phone or reduced motion fetches
 * nothing), starts only once the browser says it can play to the end without stalling, and fades in
 * over the still only when frames are actually playing, so no black frame, spinner or stutter shows. */
export function OceanVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const isPhone = useMediaQuery(PHONE_QUERY);
  const isStill = useMediaQuery(STILL_QUERY);
  const [isPlaying, setPlaying] = useState(false);
  const canPlay = typeof window !== "undefined" && typeof window.matchMedia === "function" && !isPhone && !isStill;

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (!canPlay) {
      if (element.getAttribute("src")) element.pause();
      return;
    }
    if (!element.getAttribute("src")) {
      element.setAttribute("src", SOURCE);
      element.load();
    } else if (element.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) {
      void Promise.resolve(element.play()).catch(() => undefined);
    }
  }, [canPlay]);

  function onReady() {
    const element = video.current;
    if (!element || !canPlay || !element.paused) return;
    // A browser that refuses to play (power saving) simply leaves the still.
    void Promise.resolve(element.play()).catch(() => undefined);
  }

  return (
    <video ref={video} className={isPlaying ? "sc-login__video is-playing" : "sc-login__video"}
      muted loop playsInline disablePictureInPicture disableRemotePlayback preload="auto" aria-hidden="true" tabIndex={-1}
      onCanPlayThrough={onReady} onPlaying={() => setPlaying(true)} />
  );
}

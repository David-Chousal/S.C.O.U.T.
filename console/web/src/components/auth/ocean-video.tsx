"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";

/** The width at which the sign-in page shows its video panel (login.css hides it below this). */
const PANEL_QUERY = "(min-width: 640px)";
const STILL_QUERY = "(prefers-reduced-motion: reduce)";

/** Play, leaving the poster and a Play key if the browser refuses (power saving, autoplay policy). */
function playOrStay(element: HTMLVideoElement, onRefused: () => void) {
  Promise.resolve(element.play()).catch(onRefused);
}

/** The sign-in page's looping ocean, behind the brand copy (encoded by scripts/build-login-video.py).
 * Muted and decorative. It never autoplays from markup and preloads nothing, so a phone, where the
 * panel is hidden, fetches no video at all; it starts from script only when the panel is on screen
 * and the reader has not asked for reduced motion. Otherwise the panel's still (a CSS background in
 * login.css, so a phone does not fetch it either) shows through, and the key plays it on request. The key pauses it at any time (WCAG 2.2.2). */
export function OceanVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element || typeof window.matchMedia !== "function") return;
    if (!window.matchMedia(PANEL_QUERY).matches || window.matchMedia(STILL_QUERY).matches) return;
    playOrStay(element, () => setPlaying(false));
  }, []);

  function toggle() {
    const element = video.current;
    if (!element) return;
    if (element.paused) playOrStay(element, () => setPlaying(false));
    else element.pause();
  }

  return (
    <>
      <video ref={video} className="sc-login__video" muted loop playsInline
        preload="none" aria-hidden="true" tabIndex={-1}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
        <source src="/login/ocean.webm" type={'video/webm; codecs="av01.0.04M.08"'} />
        <source src="/login/ocean.mp4" type="video/mp4" />
      </video>
      <button type="button" className="sc-login__play" onClick={toggle}
        aria-label={playing ? "Pause background video" : "Play background video"}>
        <Icon name={playing ? "pause" : "play"} />
      </button>
    </>
  );
}

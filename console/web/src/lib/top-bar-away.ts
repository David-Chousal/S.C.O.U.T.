"use client";

import { useEffect, useState } from "react";

// At 200 % zoom (720 × 450) the fixed bars took 22 % of the screen. Under 480 px of height the
// top bar slides away while scrolling down and returns on scroll up, as Safari's does (audit 2, P2-39).
const SHORT_SCREEN = 480;
/** Scroll past the bar's own height before it may leave. */
const TOP_ZONE = 52;
/** Ignore movements smaller than this, so a trackpad's jitter does not flicker the bar. */
const JITTER = 4;

export interface ScrollStep { lastY: number; y: number; height: number; away: boolean }

/** Whether the top bar should be out of view after one scroll step. */
export function topBarAway({ lastY, y, height, away }: ScrollStep): boolean {
  if (height >= SHORT_SCREEN || y < TOP_ZONE) return false;
  if (y > lastY + JITTER) return true;
  if (y < lastY - JITTER) return false;
  return away;
}

/** Tracks the window's scroll and says when the top bar should step aside. */
export function useTopBarAway(): boolean {
  const [away, setAway] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setAway((was) => topBarAway({ lastY, y, height: window.innerHeight, away: was }));
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return away;
}

"use client";

import { useCallback, useRef, useState } from "react";

/** An element's content width, kept current with a ResizeObserver. A callback ref, so the observer
 * binds whenever the element mounts, including after an empty state (audit finding D5: an effect
 * with no dependencies ran while the chart was hidden and never observed it). */
export function useElementWidth(initial = 640, min = 240): [(element: HTMLElement | null) => void, number] {
  const [width, setWidth] = useState(initial);
  const observer = useRef<ResizeObserver | null>(null);
  const ref = useCallback((element: HTMLElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!element || typeof ResizeObserver === "undefined") return;
    observer.current = new ResizeObserver(([entry]) => setWidth(Math.max(min, entry.contentRect.width)));
    observer.current.observe(element);
  }, [min]);
  return [ref, width];
}

"use client";

import { useEffect, useState } from "react";

/** Whether a media query matches now, following it as the window changes. False where the browser
 * (or the test DOM) has no matchMedia. */
export function useMediaQuery(query: string): boolean {
  const supported = typeof window !== "undefined" && typeof window.matchMedia === "function";
  const [matches, setMatches] = useState(() => supported && window.matchMedia(query).matches);
  useEffect(() => {
    if (!supported) return undefined;
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);
    onChange();
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  }, [query, supported]);
  return matches;
}

/** The console's phone width, the same as the stylesheets' 639 px breakpoint. */
export const PHONE_QUERY = "(max-width: 639px)";

/** Whether a control sits in a sheet or dialog. On a phone what it opens must then not be another
 * sheet (CLAUDE.md standing rule 10). */
export const isInDialog = (element: Element | null): boolean => Boolean(element?.closest('[role="dialog"]'));

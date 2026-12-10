"use client";

import { useEffect } from "react";

/** Pins a signed-out page to the light theme while it is open (David, 2026-12-10). The boot script
 * already skips these pages on a full load; this covers arriving from inside the console (signing
 * out goes to /login/ without a reload), and hands the reader's own theme back on leaving. */
export function LightTheme() {
  useEffect(() => {
    const root = document.documentElement;
    const before = root.getAttribute("data-theme");
    root.setAttribute("data-theme", "light");
    return () => {
      if (before === null) root.removeAttribute("data-theme");
      else root.setAttribute("data-theme", before);
    };
  }, []);
  return null;
}

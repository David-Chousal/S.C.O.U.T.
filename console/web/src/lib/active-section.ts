"use client";

import { useEffect, useState } from "react";

/** The section being read: the last one whose top has scrolled past `line`, else the first. */
export function activeSection(tops: readonly { id: string; top: number }[], line: number): string | null {
  const passed = tops.filter((t) => t.top <= line);
  return (passed.at(-1) ?? tops[0])?.id ?? null;
}

/** Follows the page's scroll and names the section in view, for an "On this page" index. */
export function useActiveSection(ids: readonly string[], line = 140): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  useEffect(() => {
    const update = () => {
      const tops = ids.flatMap((id) => {
        const el = document.getElementById(id);
        return el ? [{ id, top: el.getBoundingClientRect().top }] : [];
      });
      setActive(activeSection(tops, line));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [ids, line]);
  return active;
}

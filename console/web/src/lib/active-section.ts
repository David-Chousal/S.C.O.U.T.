"use client";

import { useEffect, useState } from "react";

/** The reader taking over the scroll, which ends a hold on the section they clicked. */
const TAKEOVER_EVENTS = ["wheel", "touchmove", "pointerdown", "keydown"] as const;

/** The section being read: the last one whose top has scrolled past `line`, else the first. */
export function activeSection(tops: readonly { id: string; top: number }[], line: number): string | null {
  const passed = tops.filter((t) => t.top <= line);
  return (passed.at(-1) ?? tops[0])?.id ?? null;
}

/** The section a plain click on a same-page link goes to. A modified click opens a tab instead. */
function clickedSection(event: MouseEvent, ids: readonly string[]): string | null {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const href = (event.target as Element).closest('a[href^="#"]')?.getAttribute("href");
  return ids.find((id) => `#${id}` === href) ?? null;
}

/** Follows the page's scroll and names the section in view, for an "On this page" index. A clicked
 * section is named at once and held while the page glides to it, so the sections passed on the way
 * are not, and one too near the page's end to reach `line` still is. */
export function useActiveSection(ids: readonly string[], line = 140): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  useEffect(() => {
    let isHeld = false;
    const update = () => {
      if (isHeld) return;
      const tops = ids.flatMap((id) => {
        const el = document.getElementById(id);
        return el ? [{ id, top: el.getBoundingClientRect().top }] : [];
      });
      setActive(activeSection(tops, line));
    };
    const hold = (event: MouseEvent) => {
      const id = clickedSection(event, ids);
      if (!id) return;
      isHeld = true;
      setActive(id);
    };
    const release = () => { isHeld = false; };
    update();
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("click", hold);
    TAKEOVER_EVENTS.forEach((name) => window.addEventListener(name, release, { passive: true }));
    return () => {
      window.removeEventListener("scroll", update);
      document.removeEventListener("click", hold);
      TAKEOVER_EVENTS.forEach((name) => window.removeEventListener(name, release));
    };
  }, [ids, line]);
  return active;
}

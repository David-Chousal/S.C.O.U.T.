"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useActiveSection } from "@/lib/active-section";

const PAGE_INDEX = [
  { id: "flow", label: "How readings reach the console" },
  { id: "shore", label: "Connect a shore station" },
  { id: "buoy", label: "Add a buoy" },
  { id: "settings", label: "Change how a buoy behaves" },
  { id: "log", label: "Log work on a buoy" },
  { id: "trouble", label: "Fix something that looks wrong" },
  { id: "fred", label: "Ask Fred" },
  { id: "roles", label: "Who can do what" },
  { id: "keys", label: "Keyboard shortcuts" },
  { id: "api", label: "Scripts and notebooks" },
];

const INDEX_IDS = PAGE_INDEX.map((entry) => entry.id);

/** "On this page", with the section being read marked as you scroll (2026-12-08). The mark is one
 * bar that glides from link to link (2026-12-31). */
export function PageIndex() {
  const active = useActiveSection(INDEX_IDS);
  const navRef = useRef<HTMLElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);

  // Set through the DOM, never an inline style attribute (strict CSP).
  function placeMark() {
    const link = navRef.current?.querySelector<HTMLElement>('[aria-current="location"]');
    const mark = markRef.current;
    if (!link || !mark) return;
    mark.style.setProperty("--mark-y", `${link.offsetTop}px`);
    mark.style.setProperty("--mark-h", `${link.offsetHeight}px`);
  }

  useLayoutEffect(placeMark, [active]);

  // The index appearing on a wide page, or the web font arriving, moves the links without a render.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(placeMark);
    observer.observe(nav);
    return () => observer.disconnect();
  }, []);

  return (
    <nav ref={navRef} className="sc-guide__index" aria-label="On this page">
      <span className="sc-guide__eyebrow">On this page</span>
      <ul>
        {PAGE_INDEX.map((entry) => (
          <li key={entry.id}><a href={`#${entry.id}`} aria-current={active === entry.id ? "location" : undefined}>{entry.label}</a></li>
        ))}
      </ul>
      <span ref={markRef} className="sc-guide__mark" aria-hidden="true" />
    </nav>
  );
}

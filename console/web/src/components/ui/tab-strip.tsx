"use client";

import { useEffect, useLayoutEffect, useRef, type KeyboardEventHandler, type PointerEvent, type ReactNode } from "react";

interface TabStripProps {
  /** The tab list's accessible name. */
  label: string;
  /** The tabs: `.sc-tab` buttons, the current one with aria-selected="true". */
  children: ReactNode;
  className?: string;
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
}

/** Puts a marker over a tab. Set through the DOM, never an inline style attribute (strict CSP).
 * `instant` skips the glide: on first showing and when the tabs themselves move. A marker already
 * on its way to that spot is left alone, so a resize mid-glide does not cut it short. */
function moveTo(marker: HTMLElement | null, tab: HTMLElement, instant: boolean): void {
  if (!marker) return;
  const spot = { "--tab-x": tab.offsetLeft, "--tab-y": tab.offsetTop, "--tab-w": tab.offsetWidth, "--tab-h": tab.offsetHeight };
  const entries = Object.entries(spot).map(([name, size]) => [name, `${size}px`] as const);
  if (entries.every(([name, size]) => marker.style.getPropertyValue(name) === size)) return;
  marker.toggleAttribute("data-instant", instant);
  entries.forEach(([name, size]) => marker.style.setProperty(name, size));
  // Reading a size applies the position now, so the next move glides from here.
  if (instant) void marker.offsetWidth;
  marker.removeAttribute("data-instant");
}

/** On a phone the strip scrolls sideways: bring a current tab that is cut off, as when a link opens
 * it, back into view without moving the page. */
function reveal(strip: HTMLElement, tab: HTMLElement): void {
  const end = tab.offsetLeft + tab.offsetWidth;
  if (tab.offsetLeft < strip.scrollLeft) strip.scrollLeft = tab.offsetLeft;
  else if (end > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = end - strip.clientWidth;
}

/** The console's one tab bar. A gray box follows the mouse from tab to tab, and the line under the
 * current tab glides to the one pressed. */
export function TabStrip({ label, children, className, onKeyDown }: TabStripProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const hoverRef = useRef<HTMLSpanElement>(null);
  const isPlaced = useRef(false);
  const shownRef = useRef<HTMLElement | null>(null);

  function placeLine(instant: boolean) {
    const selected = stripRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    lineRef.current?.toggleAttribute("data-shown", Boolean(selected));
    if (!selected) return;
    moveTo(lineRef.current, selected, instant);
    // Only when the tab changed, so the strip never fights someone scrolling it.
    if (stripRef.current && shownRef.current !== selected) reveal(stripRef.current, selected);
    shownRef.current = selected;
  }

  // After every render, since any of them may have changed the current tab or a tab's name.
  useLayoutEffect(() => {
    placeLine(!isPlaced.current);
    isPlaced.current = true;
  });

  // The strip wrapping, or the web font arriving, moves the tabs without a render.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || typeof ResizeObserver === "undefined") return undefined;
    let isFirst = true;
    const observer = new ResizeObserver(() => {
      if (!isFirst) placeLine(true);
      isFirst = false;
    });
    [strip, ...strip.querySelectorAll(".sc-tab")].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  function hide() {
    hoverRef.current?.removeAttribute("data-shown");
  }

  function onPointerOver(event: PointerEvent<HTMLDivElement>) {
    const tab = (event.target as Element).closest<HTMLElement>(".sc-tab:not(:disabled)");
    if (event.pointerType !== "mouse" || !tab) {
      hide();
      return;
    }
    moveTo(hoverRef.current, tab, !hoverRef.current?.hasAttribute("data-shown"));
    hoverRef.current?.setAttribute("data-shown", "");
  }

  return (
    <div ref={stripRef} className={className ? `sc-tabs ${className}` : "sc-tabs"} role="tablist" aria-label={label}
      onKeyDown={onKeyDown} onPointerOver={onPointerOver} onPointerLeave={hide}>
      <span ref={hoverRef} className="sc-tabs__hover" aria-hidden="true" />
      {children}
      <span ref={lineRef} className="sc-tabs__line" aria-hidden="true" />
    </div>
  );
}

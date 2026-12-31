"use client";

import { useId, useRef, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { Icon } from "./icon";

const DRAG_PX = 5;

interface PickTileProps {
  name: string;
  /** What pressing it does, for screen readers ("Add Text"). */
  label: string;
  description: string;
  /** A wireframe of the thing, drawn on a 64 × 32 grid. */
  glyph: ReactNode;
  onPick: () => void;
  /** Start dragging it into place. Not called for touch, where a drag scrolls the page. */
  onDragStart?: (event: PointerEvent<HTMLElement>) => void;
  /** Already in use: faded with a ✓. */
  placed?: boolean;
  disabled?: boolean;
}

/** One thing to add, in a palette (`.sc-palette`): its wireframe over its name, or beside it in a
 * `.sc-palette--rows`, the description as a hover tip. Click picks it, drag places it. The Dashboard's bays and a report's blocks both use it. */
export function PickTile({ name, label, description, glyph, onPick, onDragStart, placed = false, disabled = false }: PickTileProps) {
  const tipId = useId();
  const down = useRef<{ x: number; y: number } | null>(null);

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    down.current = { x: event.clientX, y: event.clientY };
    if (event.pointerType !== "touch") onDragStart?.(event);
  }
  function onClick(event: MouseEvent<HTMLButtonElement>) {
    const start = down.current;
    down.current = null;
    // A press that travelled was a drag; its drop already placed it. A key press (detail 0) never travels.
    if (event.detail > 0 && start && Math.hypot(event.clientX - start.x, event.clientY - start.y) >= DRAG_PX) return;
    onPick();
  }

  return (
    <span className="sc-tip-host">
      <button type="button" className={placed ? "sc-tile-pick is-placed" : "sc-tile-pick"} aria-describedby={tipId} aria-label={label}
        disabled={disabled} onPointerDown={onPointerDown} onClick={onClick}>
        <svg className="sc-tile-pick__glyph" viewBox="0 0 64 32" aria-hidden="true">{glyph}</svg>
        <span className="sc-tile-pick__name">{name}</span>
        {placed && <span className="sc-tile-pick__check"><Icon name="check" /></span>}
      </button>
      <span id={tipId} className="sc-tip sc-tip--hover">{description}</span>
    </span>
  );
}

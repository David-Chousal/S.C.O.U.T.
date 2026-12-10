"use client";

import { useId, useRef, type MouseEvent, type PointerEvent } from "react";
import { Icon } from "@/components/ui/icon";
import type { Buoy } from "@/lib/api/types";
import { BAY_KINDS, freeOptions, type BayConfig, type BayKind } from "@/lib/dashboard/layout";
import { GLYPHS } from "./bay-sketch";

interface BayLibraryProps {
  bays: BayConfig[];
  buoys: Pick<Buoy, "buoy_id" | "label">[];
  onAdd: (kind: BayKind, options: { buoy?: number; variable?: string }) => void;
  /** Start dragging a new bay of this kind onto the board. */
  onDragStart: (kind: BayKind, options: { buoy?: number; variable?: string }, event: PointerEvent<HTMLElement>) => void;
  /** Bring a bay already on the board into view. */
  onReveal: (id: string) => void;
}

const DRAG_PX = 5;

/** One bay kind as a tile: its wireframe and name, the description as a hover tip. Click adds it at
 * the top, drag places it. A kind already on the board (with no choice left) is faded with a ✓,
 * and clicking it shows that bay instead. Buoy and metric are chosen on the bay itself. */
function LibraryTile({ kind, bays, buoys, onAdd, onDragStart, onReveal }: BayLibraryProps & { kind: BayKind }) {
  const info = BAY_KINDS[kind];
  const tipId = useId();
  const down = useRef<{ x: number; y: number } | null>(null);
  const options = freeOptions(bays, kind, buoys);
  const placed = options === null ? bays.find((bay) => bay.kind === kind) : undefined;
  const canAdd = options !== null;

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    down.current = { x: event.clientX, y: event.clientY };
    if (canAdd && event.pointerType !== "touch") onDragStart(kind, options, event);
  }
  function onClick(event: MouseEvent<HTMLButtonElement>) {
    const start = down.current;
    // A press that travelled was a drag; its drop already placed the bay.
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) >= DRAG_PX) return;
    if (canAdd) onAdd(kind, options);
    else if (placed) onReveal(placed.id);
  }

  return (
    <span className="sc-tip-host">
      <button type="button" className={canAdd ? "sc-tile-pick" : "sc-tile-pick is-placed"} aria-describedby={tipId}
        aria-label={canAdd ? `Add ${info.name}` : `${info.name}, on the board: show it`} onPointerDown={onPointerDown} onClick={onClick}>
        <svg className="sc-tile-pick__glyph" viewBox="0 0 64 32" aria-hidden="true">{GLYPHS[kind]}</svg>
        <span className="sc-tile-pick__name">{info.name}</span>
        {!canAdd && <span className="sc-tile-pick__check"><Icon name="check" /></span>}
      </button>
      <span id={tipId} className="sc-tip sc-tip--hover">{info.description}</span>
    </span>
  );
}

/** Every bay the board can show, as a palette of tiles. */
export function BayLibrary(props: BayLibraryProps) {
  return (
    <aside className="sc-lib-rail" aria-label="Add a bay">
      <div className="sc-palette">
        {(Object.keys(BAY_KINDS) as BayKind[]).map((kind) => <LibraryTile key={kind} kind={kind} {...props} />)}
      </div>
      <span className="sc-help sc-palette__hint">Drag a tile onto the board, or click to add it at the top.</span>
    </aside>
  );
}

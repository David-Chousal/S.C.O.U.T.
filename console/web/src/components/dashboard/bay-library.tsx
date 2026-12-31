"use client";

import type { PointerEvent } from "react";
import { PickTile } from "@/components/ui/pick-tile";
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

/** One bay kind as a tile. Click adds it at the top, drag places it. A kind already on the board
 * (with no choice left) is faded with a ✓, and clicking it shows that bay instead. Buoy and metric
 * are chosen on the bay itself. */
function LibraryTile({ kind, bays, buoys, onAdd, onDragStart, onReveal }: BayLibraryProps & { kind: BayKind }) {
  const { name, description } = BAY_KINDS[kind];
  const options = freeOptions(bays, kind, buoys);
  if (options === null) {
    const placed = bays.find((bay) => bay.kind === kind);
    return <PickTile name={name} label={`${name}, on the board: show it`} description={description} glyph={GLYPHS[kind]} placed
      onPick={() => { if (placed) onReveal(placed.id); }} />;
  }
  return <PickTile name={name} label={`Add ${name}`} description={description} glyph={GLYPHS[kind]}
    onPick={() => onAdd(kind, options)} onDragStart={(event) => onDragStart(kind, options, event)} />;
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

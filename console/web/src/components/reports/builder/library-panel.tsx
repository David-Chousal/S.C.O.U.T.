"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { TabStrip } from "@/components/ui/tab-strip";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon-paths";
import { PickTile } from "@/components/ui/pick-tile";
import { BLOCK_INFO, createBlock, type BlockKind } from "@/lib/report/document";
import { BLOCK_GLYPHS } from "./block-glyphs";
import type { BlockDrag } from "./use-block-drag";

/** The kinds offered in the library, grouped by what they put on the page. */
export const LIBRARY: { title: string; kinds: BlockKind[] }[] = [
  { title: "Content", kinds: ["title", "text", "image"] },
  { title: "Data", kinds: ["keyFigures", "timeSeries", "summaryTable", "readingsTable", "heatStress", "buoyHealth", "alerts", "fieldLog"] },
  { title: "Layout", kinds: ["pageBreak", "divider"] },
];

interface BlocksTabProps { canEdit: boolean; onAdd: (block: ReturnType<typeof createBlock>) => void; drag: BlockDrag }

/** Every block kind as a slim row, its drawing beside its name: click adds it below the selected
 * block (or at the end), drag places it on the page. */
export function BlocksTab({ canEdit, onAdd, drag }: BlocksTabProps) {
  return (
    <div className="sc-palette-groups">
      {LIBRARY.map(({ title, kinds }) => (
        <div key={title} className="sc-palette-group" role="group" aria-label={title}>
          <span className="sc-tag" aria-hidden="true">{title}</span>
          <div className="sc-palette sc-palette--rows">
            {kinds.map((kind) => {
              const { label, description } = BLOCK_INFO[kind];
              return <PickTile key={kind} name={label} label={`Add ${label}`} description={description} glyph={BLOCK_GLYPHS[kind]} disabled={!canEdit}
                onPick={() => onAdd(createBlock(kind))} onDragStart={(event) => drag.start({ type: "new", kind, options: {} }, kind, label, 12, event)} />;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export interface LibraryTab { id: string; label: string; icon: IconName; content: ReactNode }

interface LibraryPanelProps {
  tabs: LibraryTab[];
  footer?: ReactNode;
  /** While a block's options are open, the panel is an icon strip so the page gets the room (audit 1, RP2). */
  collapsed?: boolean;
  onExpand?: () => void;
}

/** The left panel: tabs for the library, with anything else (recent CSVs) below them. */
export function LibraryPanel({ tabs, footer, collapsed = false, onExpand }: LibraryPanelProps) {
  const [active, setActive] = useState(tabs[0]?.id);
  const current = tabs.find((t) => t.id === active) ?? tabs[0];
  /** The WAI-ARIA tabs pattern: arrows move between tabs, Home and End go to the ends. */
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const at = tabs.findIndex((t) => t.id === current?.id);
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const tab = tabs[(next + tabs.length) % tabs.length];
    setActive(tab.id);
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-tab="${tab.id}"]`)?.focus();
  };
  if (collapsed) {
    return (
      <div className="sc-rb-strip" role="group" aria-label="Report library">
        {tabs.map((tab) => (
          <button key={tab.id} type="button" className="sc-key sc-key--icon" aria-label={tab.label} title={tab.label}
            onClick={() => { setActive(tab.id); onExpand?.(); }}><Icon name={tab.icon} /></button>
        ))}
      </div>
    );
  }
  return (
    <>
      <TabStrip label="Report library" onKeyDown={onKey}>
        {tabs.map((tab) => (
          <button key={tab.id} type="button" role="tab" className="sc-tab" data-tab={tab.id} aria-selected={tab.id === current?.id}
            tabIndex={tab.id === current?.id ? 0 : -1} onClick={() => setActive(tab.id)}>{tab.label}</button>
        ))}
      </TabStrip>
      <div role="tabpanel" aria-label={current?.label}>{current?.content}</div>
      {footer}
    </>
  );
}

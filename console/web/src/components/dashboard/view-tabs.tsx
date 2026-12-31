"use client";

import { GUEST_LOCK } from "@/lib/session";
import type { ReactNode } from "react";
import { TabStrip } from "@/components/ui/tab-strip";
import { Key } from "@/components/ui/key";
import type { SavedView } from "@/lib/dashboard/layout";

interface ViewTabsProps {
  views: SavedView[];
  activeViewId: string;
  editing: boolean;
  canEdit: boolean;
  onSelect: (id: string) => void;
  onNew: () => void;
  onCustomize: () => void;
  /** Shown in place of Customize while editing. */
  editActions?: ReactNode;
  /** The view's filters (the time range), just before Customize. */
  filters?: ReactNode;
}

/** Saved views as tabs (shared ones marked), with + New view and the Customize key (or the edit keys while editing). */
export function ViewTabs({ views, activeViewId, editing, canEdit, onSelect, onNew, onCustomize, editActions, filters }: ViewTabsProps) {
  return (
    <div className="sc-viewbar">
      {/* One view is not a choice: the tab strip appears only with two or more (audit 1, K3). */}
      {views.length < 2 ? (
        canEdit && !editing ? <button type="button" className="sc-link" onClick={onNew}>+ New view</button> : <span />
      ) : (
      <TabStrip label="Dashboard views">
        {views.map((view) => (
          <button key={view.id} type="button" role="tab" className="sc-tab" aria-selected={view.id === activeViewId}
            disabled={editing && view.id !== activeViewId} onClick={() => view.id !== activeViewId && onSelect(view.id)}>
            {view.name}{view.shared && view.id !== "default" ? <span className="count">team</span> : null}
          </button>
        ))}
        {canEdit && <button type="button" className="sc-tab" disabled={editing} onClick={onNew}>+ New view</button>}
      </TabStrip>
      )}
      {editing ? editActions : (
        <span className="sc-viewbar__end">
          {filters}
          <Key icon="layout" shortcut="E" locked={canEdit ? undefined : GUEST_LOCK} onClick={onCustomize}>Customize</Key>
        </span>
      )}
    </div>
  );
}

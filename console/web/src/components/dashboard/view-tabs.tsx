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
  /** Shown in place of Customize and New view while editing. */
  editActions?: ReactNode;
  /** The view's filters (the time range), just before Customize. */
  filters?: ReactNode;
}

/** Saved views as tabs (shared ones marked), with the Customize and New view keys (or the edit keys while editing). */
export function ViewTabs({ views, activeViewId, editing, canEdit, onSelect, onNew, onCustomize, editActions, filters }: ViewTabsProps) {
  return (
    <div className="sc-viewbar">
      {/* One view is not a choice: the tab strip appears only with two or more (audit 1, K3). */}
      {views.length < 2 ? <span /> : (
      <TabStrip label="Dashboard views">
        {views.map((view) => (
          <button key={view.id} type="button" role="tab" className="sc-tab" aria-selected={view.id === activeViewId}
            disabled={editing && view.id !== activeViewId} onClick={() => view.id !== activeViewId && onSelect(view.id)}>
            {view.name}{view.shared && view.id !== "default" ? <span className="count">team</span> : null}
          </button>
        ))}
      </TabStrip>
      )}
      {editing ? editActions : (
        <span className="sc-viewbar__end">
          {filters}
          <Key icon="layout" shortcut="E" locked={canEdit ? undefined : GUEST_LOCK} onClick={onCustomize}>Customize</Key>
          <Key variant="primary" icon="plus" locked={canEdit ? undefined : GUEST_LOCK} onClick={onNew}>New view</Key>
        </span>
      )}
    </div>
  );
}

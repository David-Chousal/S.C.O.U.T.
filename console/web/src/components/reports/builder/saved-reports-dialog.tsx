"use client";

import { useState } from "react";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import { layoutOwner, type SavedLayout } from "@/lib/report/saved";
import { useLayoutAction } from "./use-layout-action";

interface SavedReportsDialogProps {
  layouts: SavedLayout[];
  /** The saved report on the page now, marked in the list. */
  openId: string | null;
  canEdit: boolean;
  /** True when the current report has changes that opening another would lose. */
  dirty: boolean;
  onOpen: (report: SavedLayout) => void;
  onClose: () => void;
  onLayoutsChanged: () => void;
}

/** The saved reports this person can open. */
export function SavedReportsDialog({ layouts, openId, canEdit, dirty, onOpen, onClose, onLayoutsChanged }: SavedReportsDialogProps) {
  const [pending, setPending] = useState<SavedLayout | null>(null);
  const act = useLayoutAction(onLayoutsChanged);
  const reports = layouts.filter((l) => l.kind === "report");
  return (
    <Dialog open title="Saved reports" onClose={onClose}>
      <div className="sc-rb-reports">
        {/* Asked here, in place, rather than in a second dialog over this one. */}
        {pending && (
          <section className="sc-rb-confirm" role="group" aria-label="Replace this report?">
            <strong>Replace this report?</strong>
            <p className="sc-help">The report on the page has changes that are not saved. Opening “{pending.name}” replaces it, and the changes are lost.</p>
            <span className="sc-row">
              <Key onClick={() => setPending(null)}>Keep editing</Key>
              <Key variant="primary" onClick={() => onOpen(pending)}>Replace</Key>
            </span>
          </section>
        )}
        {reports.length === 0 && <p className="sc-help">None yet. Save this one from the toolbar.</p>}
        {reports.map((report) => {
          const isOpen = report.id === openId;
          return (
            <div key={report.id} className={`sc-lib__item sc-lib__item--pick${isOpen ? " is-active" : ""}`} aria-current={isOpen || undefined}>
              <span className="sc-lib__text"><strong>{report.name}</strong><span className="sc-lib__desc">{isOpen ? "Open now · " : ""}{layoutOwner(report)}</span></span>
              <span className="sc-row sc-rb-row-keys">
                <Key onClick={() => (dirty ? setPending(report) : onOpen(report))}>Open</Key>
                {canEdit && <Key variant="danger" iconOnly icon="trash" aria-label={`Delete ${report.name}`}
                  onClick={() => act(() => api.deleteReportLayout(report.id), `Deleted “${report.name}”`)} />}
              </span>
            </div>
          );
        })}
      </div>
    </Dialog>
  );
}

"use client";

import { useState } from "react";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import type { SavedLayout } from "@/lib/report/saved";

/** Whether the report is kept, in one word beside its title. */
export function SaveState({ saved, dirty }: { saved: boolean; dirty: boolean }) {
  return (
    <span className={`sc-help sc-rb-save-state${dirty ? " is-dirty" : ""}`} role="status"
      title={saved ? undefined : "Not saved yet. A draft is kept in this browser."}>{saved ? (dirty ? "Unsaved" : "Saved") : "Draft"}</span>
  );
}

interface SaveAsDialogProps {
  /** The name offered: the report's title, or "… copy" of a saved one. */
  suggested: string;
  onClose: () => void;
  onSaveAs: (kind: SavedLayout["kind"], name: string, shared: boolean) => Promise<boolean>;
}

/** Save as a new report or template. Saved reports are shared with the team unless unticked
 * (decided 2026-11-18). */
export function SaveAsDialog({ suggested, onClose, onSaveAs }: SaveAsDialogProps) {
  const [kind, setKind] = useState<SavedLayout["kind"]>("report");
  const [name, setName] = useState(suggested);
  const [shared, setShared] = useState(true);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    if (await onSaveAs(kind, name.trim(), shared)) onClose();
    else setBusy(false);
  };
  return (
    <Dialog open title="Save as" onClose={onClose}
      footer={<><Key onClick={onClose}>Cancel</Key><Key variant="primary" disabled={busy || !name.trim()} onClick={submit}>{busy ? "Saving…" : "Save"}</Key></>}>
      <div className="sc-rb-saveas">
        <fieldset className="sc-settings-choices">
          <legend className="sc-label">Save it as</legend>
          <label className="sc-row"><input type="radio" name="save-kind" checked={kind === "report"} onChange={() => setKind("report")} />A report (this layout and its buoys and dates)</label>
          <label className="sc-row"><input type="radio" name="save-kind" checked={kind === "template"} onChange={() => setKind("template")} />A template (layout only, to start new reports)</label>
        </fieldset>
        <label className="sc-fieldset"><span className="sc-fieldset__label"><span className="sc-tag">Name</span></span>
          <input className="sc-input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></label>
        <label className="sc-row"><input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} />Share with the whole team</label>
      </div>
    </Dialog>
  );
}

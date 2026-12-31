"use client";

import { useState } from "react";
import { Banner } from "@/components/feedback/banner";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { FieldLogEntry } from "@/lib/api/types";
import { kindLabel } from "@/lib/field-log";
import { useStamp } from "@/lib/preferences-context";

interface DeleteEntryDialogProps { entry: FieldLogEntry; onClose: () => void; onDone: () => void }

/** Asks before an entry and its photos go. */
export function DeleteEntryDialog({ entry, onClose, onDone }: DeleteEntryDialogProps) {
  const stamp = useStamp();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      await api.deleteFieldLogEntry(entry.id);
      onDone();
      onClose();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Not deleted.");
      setBusy(false);
    }
  }

  return (
    <Dialog open confirm title="Delete this log entry?" onClose={onClose}
      footer={<><Key onClick={onClose}>Cancel</Key><Key variant="danger" disabled={busy} onClick={() => void remove()}>Delete</Key></>}>
      <div className="sc-dialog__body">
        <p className="sc-help">
          {kindLabel(entry.kind)}, {stamp(entry.happened_at)}. It goes from the log, the charts and new reports{entry.photos.length > 0 ? ", and its photos are deleted for good" : ""}.
        </p>
        {error && <Banner tone="failed">{error}</Banner>}
      </div>
    </Dialog>
  );
}

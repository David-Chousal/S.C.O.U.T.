"use client";

import { ActionMenu } from "@/components/overlays/action-menu";
import { Key } from "@/components/ui/key";
import { fieldLogPhotoUrl } from "@/lib/api/client";
import type { FieldLogEntry } from "@/lib/api/types";
import { kindLabel } from "@/lib/field-log";
import { useStamp } from "@/lib/preferences-context";

export interface OpenPhoto { entry: FieldLogEntry; index: number }

interface EntryRowProps {
  entry: FieldLogEntry;
  canWrite: boolean;
  onEdit: (entry: FieldLogEntry) => void;
  onDelete: (entry: FieldLogEntry) => void;
  onPhoto: (photo: OpenPhoto) => void;
}

/** One entry: what was done, when and by whom, the note, and its photos small enough to scan. */
export function EntryRow({ entry, canWrite, onEdit, onDelete, onPhoto }: EntryRowProps) {
  const stamp = useStamp();
  const [what, when] = [kindLabel(entry.kind), stamp(entry.happened_at)];
  return (
    <li className="sc-log__entry">
      <div className="sc-log__main">
        <strong className="sc-log__what">{what}</strong>
        <span className="sc-help"><time dateTime={new Date(entry.happened_at).toISOString()}>{when}</time> · logged by {entry.author}</span>
        {entry.note && <p className="sc-log__note">{entry.note}</p>}
        {entry.photos.length > 0 && (
          <ul className="sc-log__photos">
            {entry.photos.map((id, index) => (
              <li key={id}>
                <button type="button" className="sc-log__photo" aria-label={`Open photo ${index + 1} of ${what}, ${when}`} onClick={() => onPhoto({ entry, index })}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- served by the console itself, already small */}
                  <img src={fieldLogPhotoUrl(id)} alt="" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {canWrite && (
        <ActionMenu label={`Actions for ${what}, ${when}`} items={[
          { label: "Edit", icon: "document", onSelect: () => onEdit(entry) },
          { label: "Delete", icon: "trash", danger: true, onSelect: () => onDelete(entry) },
        ]} />
      )}
    </li>
  );
}

/** One photo, large, with keys to the entry's others. */
export function PhotoView({ photo, onPhoto }: { photo: OpenPhoto; onPhoto: (photo: OpenPhoto) => void }) {
  const { entry, index } = photo;
  const count = entry.photos.length;
  return (
    <div className="sc-dialog__body">
      {/* eslint-disable-next-line @next/next/no-img-element -- served by the console itself, already small */}
      <img className="sc-log__large" src={fieldLogPhotoUrl(entry.photos[index])} alt={`${kindLabel(entry.kind)}, photo ${index + 1} of ${count}`} />
      {count > 1 && (
        <span className="sc-row">
          <Key iconOnly icon="chevron-left" aria-label="Previous photo" disabled={index === 0} onClick={() => onPhoto({ entry, index: index - 1 })} />
          <span className="sc-help" role="status">{index + 1} of {count}</span>
          <Key iconOnly icon="chevron-right" aria-label="Next photo" disabled={index === count - 1} onClick={() => onPhoto({ entry, index: index + 1 })} />
        </span>
      )}
    </div>
  );
}

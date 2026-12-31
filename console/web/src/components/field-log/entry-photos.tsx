"use client";

import { useRef } from "react";
import { Key } from "@/components/ui/key";
import { fieldLogPhotoUrl } from "@/lib/api/client";
import { MAX_PHOTOS } from "@/lib/field-log";
import { plural } from "@/lib/format";

interface EntryPhotosProps {
  /** Ids of photos already stored with the entry. */
  stored: string[];
  /** Chosen here, sent when the entry is saved. */
  chosen: File[];
  busy: boolean;
  onStored: (stored: string[]) => void;
  onChosen: (chosen: File[]) => void;
}

/** The form's photos: the ones already saved, the ones about to be, and a key that opens the
 * camera or the photo library on a phone. */
export function EntryPhotos({ stored, chosen, busy, onStored, onChosen }: EntryPhotosProps) {
  const picker = useRef<HTMLInputElement>(null);
  const room = MAX_PHOTOS - stored.length - chosen.length;

  function add(files: FileList | null) {
    if (files) onChosen([...chosen, ...[...files].slice(0, room)]);
    if (picker.current) picker.current.value = "";
  }

  return (
    <div className="sc-fieldset">
      <span className="sc-fieldset__label"><span className="sc-tag">Photos</span></span>
      {stored.length + chosen.length > 0 && (
        <ul className="sc-log__files">
          {stored.map((id, i) => (
            <li key={id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- served by the console itself, already small */}
              <img src={fieldLogPhotoUrl(id)} alt="" />
              <span>Photo {i + 1}</span>
              <Key iconOnly icon="close" aria-label={`Remove photo ${i + 1}`} disabled={busy} onClick={() => onStored(stored.filter((other) => other !== id))} />
            </li>
          ))}
          {chosen.map((file, i) => (
            <li key={`${file.name}-${file.lastModified}-${i}`}>
              <span>{file.name}</span>
              <Key iconOnly icon="close" aria-label={`Remove ${file.name}`} disabled={busy} onClick={() => onChosen(chosen.filter((other) => other !== file))} />
            </li>
          ))}
        </ul>
      )}
      <span className="sc-row">
        <Key icon="plus" disabled={busy || room <= 0} onClick={() => picker.current?.click()}>Add photos</Key>
        <span className="sc-help">{room > 0 ? `Up to ${plural(room, "more photo")}` : `${MAX_PHOTOS} photos is the most an entry holds`}</span>
      </span>
      <input ref={picker} type="file" accept="image/jpeg,image/png" multiple hidden aria-label="Choose photos" onChange={(event) => add(event.target.files)} />
    </div>
  );
}

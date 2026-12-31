"use client";

import { useId, useState, type FormEvent } from "react";
import { Banner } from "@/components/feedback/banner";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api/client";
import type { FieldLogEntry, FieldLogInput, FieldLogKind } from "@/lib/api/types";
import { FIELD_LOG_KIND_LABEL, FIELD_LOG_KINDS, fromLocalInput, MAX_NOTE, toLocalInput } from "@/lib/field-log";
import { hoverTime, plural } from "@/lib/format";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { EntryPhotos } from "./entry-photos";

const KIND_OPTIONS = FIELD_LOG_KINDS.map((kind) => ({ value: kind, label: FIELD_LOG_KIND_LABEL[kind] }));
const messageOf = (failure: unknown) => (failure instanceof Error ? failure.message : "The console did not answer. Try again.");

interface EntryDialogProps {
  buoy: { buoy_id: number; label: string };
  /** The entry to edit, or null to log new work. */
  entry: FieldLogEntry | null;
  onClose: () => void;
  onSaved: () => void;
}

/** Sends each photo in turn; the ones that failed come back so they can be tried again. */
async function sendPhotos(entryId: string, files: File[]): Promise<{ failed: File[]; reason: string }> {
  const failed: File[] = [];
  let reason = "";
  for (const file of files) {
    try {
      await api.addFieldLogPhoto(entryId, await shrinkPhoto(file));
    } catch (failure) {
      failed.push(file);
      reason = messageOf(failure);
    }
  }
  return { failed, reason };
}

/** Logs work done on a buoy, or corrects an entry. The time is when the work happened, typed in this
 * device's zone, since that is the clock the person on the boat is reading. If a photo does not go
 * through (a pier's signal), the entry is already saved and Save tries only that photo again. */
export function EntryDialog({ buoy, entry, onClose, onSaved }: EntryDialogProps) {
  const formId = useId();
  const [savedId, setSavedId] = useState(entry?.id ?? null);
  const [kind, setKind] = useState<FieldLogKind>(entry?.kind ?? "inspected");
  const [when, setWhen] = useState(() => toLocalInput(entry?.happened_at ?? Date.now()));
  const [note, setNote] = useState(entry?.note ?? "");
  const [stored, setStored] = useState(entry?.photos ?? []);
  const [kept, setKept] = useState(entry?.photos ?? []);
  const [chosen, setChosen] = useState<File[]>([]);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const at = fromLocalInput(when);

  async function save(input: FieldLogInput): Promise<string> {
    if (savedId) {
      await api.editFieldLogEntry(savedId, input);
      return savedId;
    }
    const { id } = await api.addFieldLogEntry(buoy.buoy_id, input);
    setSavedId(id);
    return id;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (at === null) return setProblem("Say when the work was done.");
    setProblem("");
    setBusy(true);
    try {
      // An untouched time keeps the seconds the entry was saved with.
      const happenedAt = entry && when === toLocalInput(entry.happened_at) ? entry.happened_at : at;
      const entryId = await save({ kind, happened_at: happenedAt, note: note.trim() });
      for (const photo of stored.filter((id) => !kept.includes(id))) {
        await api.deleteFieldLogPhoto(photo);
        setStored((ids) => ids.filter((id) => id !== photo));
      }
      const { failed, reason } = await sendPhotos(entryId, chosen);
      onSaved();
      if (failed.length === 0) return onClose();
      setChosen(failed);
      setProblem(`The entry is saved, but ${plural(failed.length, "photo")} did not go through. ${reason} Save again to retry.`);
    } catch (failure) {
      setProblem(messageOf(failure));
    }
    setBusy(false);
  }

  return (
    <Dialog open title={entry ? "Edit log entry" : `Log a visit to ${buoy.label}`} onClose={onClose}
      footer={<><Key onClick={onClose}>Cancel</Key><Key variant="primary" type="submit" form={formId} disabled={busy}>{busy ? "Saving…" : savedId ? "Save changes" : "Save entry"}</Key></>}>
      <form className="sc-log__form" id={formId} onSubmit={(event) => void submit(event)}>
        <div className="sc-fieldset">
          <span className="sc-fieldset__label"><label className="sc-tag" htmlFor={`${formId}-kind`}>What was done</label></span>
          <Select id={`${formId}-kind`} data-autofocus="" value={kind} options={KIND_OPTIONS} onChange={setKind} />
        </div>
        <div className="sc-fieldset">
          <span className="sc-fieldset__label"><label className="sc-tag" htmlFor={`${formId}-when`}>When it was done</label></span>
          <input id={`${formId}-when`} className="sc-input" type="datetime-local" required value={when} aria-describedby={`${formId}-when-help`}
            onChange={(event) => setWhen(event.target.value)} />
          <span id={`${formId}-when-help`} className="sc-help">Your device&rsquo;s time{at === null ? "" : `, ${hoverTime(at)}`}. Charts mark this moment.</span>
        </div>
        <div className="sc-fieldset">
          <span className="sc-fieldset__label"><label className="sc-tag" htmlFor={`${formId}-note`}>Note</label></span>
          <textarea id={`${formId}-note`} className="sc-input sc-input--area" rows={4} maxLength={MAX_NOTE} required={kind === "other"} value={note}
            placeholder="e.g. Heavy algae on the turbidity window; wiped with fresh water" onChange={(event) => setNote(event.target.value)} />
        </div>
        <EntryPhotos stored={kept} chosen={chosen} busy={busy} onStored={setKept} onChosen={setChosen} />
        {problem && <Banner tone="failed">{problem}</Banner>}
      </form>
    </Dialog>
  );
}

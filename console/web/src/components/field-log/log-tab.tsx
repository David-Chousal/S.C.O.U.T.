"use client";

import { useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { DelayedSkeleton, Freshness, LoadFailure } from "@/components/feedback/load-state";
import { Dialog } from "@/components/overlays/dialog";
import { PagedTable, usePages } from "@/components/table/paged-table";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { FieldLogEntry } from "@/lib/api/types";
import { kindLabel } from "@/lib/field-log";
import { can, lockReason, useSession } from "@/lib/session";
import { useApi } from "@/lib/use-api";
import { useWhen } from "@/lib/preferences-context";
import { DeleteEntryDialog } from "./delete-entry-dialog";
import { EntryDialog } from "./entry-dialog";
import { ImportCardDialog } from "./import-card-dialog";
import { EntryRow, PhotoView, type OpenPhoto } from "./entry-row";

/** A buoy's Log tab: what people did to it, newest work first, and where its SD card is imported. */
export function LogTab({ buoy }: { buoy: { buoy_id: number; label: string } }) {
  const { user } = useSession();
  const stamp = useWhen();
  const { data, error, updatedAt, reload } = useApi<{ entries: FieldLogEntry[] }>(() => api.fieldLog(buoy.buoy_id));
  const [editing, setEditing] = useState<FieldLogEntry | "new" | null>(null);
  const [deleting, setDeleting] = useState<FieldLogEntry | null>(null);
  const [importing, setImporting] = useState(false);
  const [photo, setPhoto] = useState<OpenPhoto | null>(null);
  const pages = usePages(data?.entries ?? []);

  if (!data) return error ? <LoadFailure error={error} onRetry={reload} /> : <DelayedSkeleton rows={4} label="Loading the log" />;
  const canWrite = can(user.role, "fieldlog.write");
  const add = (
    <span className="sc-controls">
      <Key icon="data" locked={lockReason(user.role, "card.import")} onClick={() => setImporting(true)}>Import SD card</Key>
      <Key variant="primary" icon="plus" locked={lockReason(user.role, "fieldlog.write")} onClick={() => setEditing("new")}>Log a visit</Key>
    </span>
  );

  return (
    <section className="sc-bay sc-bay--lead" aria-labelledby="log-title">
      <h2 className="sc-visually-hidden" id="log-title">Field log</h2>
      {error && <Freshness updatedAt={updatedAt} error={error} onRetry={reload} />}
      {data.entries.length === 0 ? (
        <EmptyState status="No entries" title="Nothing logged yet" action={add}>
          Log each visit: a cleaning, a swapped SD card, a moved anchor. It shows on this buoy&rsquo;s charts, so a change in the data can be explained.
        </EmptyState>
      ) : (
        <>
          <div className="sc-bay__head"><span className="sc-help">Newest work first</span>{add}</div>
          <PagedTable pages={pages} noun="entries">
            <ol className="sc-log">
              {pages.rows.map((entry) => (
                <EntryRow key={entry.id} entry={entry} canWrite={canWrite} onEdit={setEditing} onDelete={setDeleting} onPhoto={setPhoto} />
              ))}
            </ol>
          </PagedTable>
        </>
      )}
      {editing && <EntryDialog buoy={buoy} entry={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={reload} />}
      {importing && <ImportCardDialog buoy={buoy} onClose={() => setImporting(false)} />}
      {deleting && <DeleteEntryDialog entry={deleting} onClose={() => setDeleting(null)} onDone={reload} />}
      {photo && (
        <Dialog open wide title={`${kindLabel(photo.entry.kind)}, ${stamp(photo.entry.happened_at)}`} onClose={() => setPhoto(null)}>
          <PhotoView photo={photo} onPhoto={setPhoto} />
        </Dialog>
      )}
    </section>
  );
}

"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { BuoyPage } from "@/components/buoy/buoy-page";
import { DelayedSkeleton, Freshness, LoadFailure } from "@/components/feedback/load-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { BuoySettings } from "@/lib/api/types";
import { usePreferences } from "@/lib/preferences-context";
import { can, lockReason, needs, useSession } from "@/lib/session";
import { useApi } from "@/lib/use-api";
import { usePoll } from "@/lib/use-poll";
import type { Buoy } from "@/lib/api/types";
import { AddBuoyDialog } from "./add-buoy-dialog";
import { DeleteBuoyDialog, DisconnectDialog } from "./buoy-dialogs";
import { EntryDialog } from "@/components/field-log/entry-dialog";
import { useToast } from "@/components/feedback/toaster";
import { FleetList } from "./fleet-list";

/** The Fleet page: every buoy at a glance, and adding one. Readings live on the Dashboard and
 * Reports, a buoy's settings on its own page (/fleet/?buoy=N). */
export function FleetBoard() {
  const wanted = Number(useSearchParams()?.get("buoy") ?? NaN);
  if (Number.isInteger(wanted) && wanted > 0) return <BuoyPage buoyId={wanted} />;
  return <FleetOverview />;
}

function FleetOverview() {
  const { user } = useSession();
  const { preferences } = usePreferences();
  const settings = useApi<BuoySettings>(api.settings);
  const [adding, setAdding] = useState(false);
  const [disconnecting, setDisconnecting] = useState<Buoy | null>(null);
  const [deleting, setDeleting] = useState<Buoy | null>(null);
  const [logging, setLogging] = useState<Buoy | null>(null);
  const { show } = useToast();
  const [now, setNow] = useState(() => Date.now());
  // New packets, and each buoy's status, update without a reload.
  usePoll(() => { settings.reload(); setNow(Date.now()); }, 30 * 1000, preferences.refresh);

  if (!settings.data) {
    return settings.error ? <LoadFailure error={settings.error} onRetry={settings.reload} /> : <DelayedSkeleton rows={4} label="Loading the fleet" />;
  }
  // A failed poll keeps the last fleet on screen, dimmed, under a caution banner (P2-40).
  const refreshNote = <Freshness updatedAt={settings.updatedAt} error={settings.error} onRetry={settings.reload} />;
  const canAdd = can(user.role, "buoys.add");
  const { buoys } = settings.data;

  return (
    <>
      {settings.error && refreshNote}
      <section className={settings.error ? "sc-bay sc-bay--lead sc-stale" : "sc-bay sc-bay--lead"} aria-labelledby="buoys-title">
        <div className="sc-bay__head">
          <h2 className="sc-visually-hidden" id="buoys-title">Buoys</h2>
          <span className="sc-row">
            {!settings.error && refreshNote}
                        <Key variant="primary" icon="plus" locked={lockReason(user.role, "buoys.add")} onClick={() => setAdding(true)}
              title={canAdd ? undefined : `Adding a buoy needs the ${needs("buoys.add")} role`}>Add buoy</Key>
          </span>
        </div>
        {buoys.length === 0 ? (
          <EmptyState status="No buoys" title="No buoys yet">
            A buoy appears when its shore station first pushes a reading, or when it is added here.
          </EmptyState>
        ) : <FleetList buoys={buoys} remote={settings.data.firmware.remote} slotsSod={settings.data.firmware.slotsSod}
            now={now} canManage={canAdd} onDisconnect={setDisconnecting} onDelete={setDeleting}
            onLog={can(user.role, "fieldlog.write") ? setLogging : undefined} />}
      </section>
      <AddBuoyDialog open={adding} onClose={() => setAdding(false)} onAdded={settings.reload} />
      <DisconnectDialog buoy={disconnecting} onClose={() => setDisconnecting(null)} onDone={settings.reload} />
      {logging && <EntryDialog buoy={logging} entry={null} onClose={() => setLogging(null)}
        onSaved={() => show({ tone: "ok", title: `Logged for ${logging.label}` })} />}
      <DeleteBuoyDialog buoy={deleting} onClose={() => setDeleting(null)} onDone={settings.reload} />
    </>
  );
}

"use client";

import { useCallback, useState } from "react";
import { Banner } from "@/components/feedback/banner";
import { EmptyState } from "@/components/feedback/empty-state";
import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { useToast } from "@/components/feedback/toaster";
import { StatusDot } from "@/components/dashboard/status-dot";
import { Dialog } from "@/components/overlays/dialog";
import type { SignalState } from "@/components/status/signal-meter";
import { Ago } from "@/components/ui/ago";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { Buoy, FirmwareJob, FirmwareState } from "@/lib/api/types";
import { lockReason, useSession } from "@/lib/session";
import { useApi } from "@/lib/use-api";
import { usePoll } from "@/lib/use-poll";
import { UploadFirmwareDialog } from "./upload-firmware-dialog";

const POLL_MS = 60 * 1000;

export const STATES: Record<FirmwareState, { word: string; dot: SignalState; means: string }> = {
  pending: { word: "Waiting for the station", dot: "stale", means: "The shore station has not fetched it." },
  staged: { word: "At the station", dot: "stale", means: "The station has it and offers it at the buoy's next transmit." },
  offering: { word: "Offered to the buoy", dot: "stale", means: "The buoy has not accepted it yet." },
  transferring: { word: "Sending to the buoy", dot: "stale", means: "It goes over in pieces, a few at each transmit." },
  trial: { word: "On trial", dot: "stale", means: "The buoy runs it, and goes back to the old one if it cannot confirm it." },
  confirmed: { word: "Confirmed", dot: "ok", means: "The buoy runs this version." },
  rolled_back: { word: "Rolled back", dot: "failed", means: "The buoy went back to its previous version." },
  rejected: { word: "Refused", dot: "failed", means: "The station or the buoy refused it." },
  canceled: { word: "Canceled", dot: "off", means: "It was never sent to the buoy." },
};
/** The buoy has not accepted it yet, so it can still be called back (worker/firmware.js). */
const CANCELABLE: readonly FirmwareState[] = ["pending", "staged", "offering"];
const LIVE: readonly FirmwareState[] = [...CANCELABLE, "transferring", "trial"];

interface JobRowProps { job: FirmwareJob; locked?: string; onCancel: () => void }

function JobRow({ job, locked, onCancel }: JobRowProps) {
  const state = STATES[job.state];
  return (
    <li className="sc-firmware__job">
      <div className="sc-firmware__text">
        <span className="sc-firmware__title"><strong>{job.version}</strong> <StatusDot state={state.dot} word={state.word} /></span>
        <span className="sc-help">{job.detail && job.detail !== "canceled" ? `${state.means} Reported: ${job.detail}.` : state.means}</span>
        <span className="sc-help">Uploaded by {job.uploaded_by} <Ago ms={job.uploaded_at} /> · changed <Ago ms={job.updated_at} /> · {Math.ceil(job.size / 1024)} KB · <code title={job.sha256}>{job.sha256.slice(0, 12)}</code></span>
      </div>
      {CANCELABLE.includes(job.state) && <Key locked={locked} onClick={onCancel} aria-label={`Cancel ${job.version}`}>Cancel update</Key>}
    </li>
  );
}

interface CancelDialogProps { job: FirmwareJob; onClose: () => void; onDone: () => void }

function CancelDialog({ job, onClose, onDone }: CancelDialogProps) {
  const { show } = useToast();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function cancel() {
    setBusy(true);
    try {
      await api.cancelFirmware(job.id);
      show({ tone: "ok", title: `${job.version} canceled` });
      onDone();
      onClose();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Not canceled.");
      setBusy(false);
      onDone();
    }
  }

  return (
    <Dialog open confirm title={`Cancel ${job.version}?`} onClose={onClose}
      footer={<><Key onClick={onClose}>Keep it</Key><Key variant="danger" disabled={busy} onClick={() => void cancel()}>Cancel update</Key></>}>
      <div className="sc-dialog__body">
        <p>The buoy keeps the firmware it runs now. To send this version later, upload it again.</p>
        {error && <Banner tone="failed">{error}</Banner>}
      </div>
    </Dialog>
  );
}

/** A buoy's Firmware tab: what it runs, and every signed update sent to it over the radio. */
export function FirmwareTab({ buoy }: { buoy: Buoy }) {
  const { user } = useSession();
  const { data, error, reload } = useApi(useCallback(() => api.firmware(buoy.buoy_id), [buoy.buoy_id]));
  const newest = useApi(useCallback(() => api.readings(buoy.buoy_id, 1), [buoy.buoy_id]));
  const [uploading, setUploading] = useState(false);
  const [canceling, setCanceling] = useState<FirmwareJob | null>(null);
  usePoll(reload, POLL_MS, data?.jobs.some((job) => LIVE.includes(job.state)) ?? false);

  if (!data) return error ? <LoadFailure error={error} onRetry={reload} /> : <DelayedSkeleton rows={3} label="Loading firmware updates" />;
  const locked = lockReason(user.role, "firmware.write") ?? (buoy.disconnected_at ? "This buoy is disconnected, so nothing can be sent to it." : undefined);
  const running = newest.data?.readings[0]?.fw_version;
  const add = <Key variant="primary" icon="plus" locked={locked} onClick={() => setUploading(true)}>Upload firmware</Key>;
  return (
    <section className="sc-firmware" aria-label="Firmware">
      <div className="sc-bay__head">
        <span className="sc-help">{running ? `Firmware ${running} in the newest reading` : "No version reported yet"}</span>
        {data.jobs.length > 0 && add}
      </div>
      <Banner tone="caution">Shore stations can&apos;t fetch updates from here yet, so an upload waits until that is built. Until then, load the bundle into the station over USB. Updating over the radio has also never been tried on a real buoy.</Banner>
      {data.jobs.length === 0
        ? <EmptyState status="No updates" title="Nothing has been sent to this buoy" action={add}>An update goes to the buoy&apos;s shore station, then to the buoy over the radio.</EmptyState>
        : (
          <ul className="sc-firmware__jobs" aria-label="Firmware updates">
            {data.jobs.map((job) => <JobRow key={job.id} job={job} locked={lockReason(user.role, "firmware.write")} onCancel={() => setCanceling(job)} />)}
          </ul>
        )}
      {uploading && <UploadFirmwareDialog buoy={buoy} onClose={() => setUploading(false)} onUploaded={reload} />}
      {canceling && <CancelDialog job={canceling} onClose={() => setCanceling(null)} onDone={reload} />}
    </section>
  );
}

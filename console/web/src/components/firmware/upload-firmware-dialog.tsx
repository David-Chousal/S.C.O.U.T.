"use client";

import { useRef, useState } from "react";
import { Banner } from "@/components/feedback/banner";
import { useToast } from "@/components/feedback/toaster";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";

interface UploadFirmwareDialogProps {
  buoy: { buoy_id: number; label: string };
  onClose: () => void;
  onUploaded: () => void;
}

/** Sends one signed .scoutfw bundle on its way. The Worker checks it is whole, newer and meant for
 * this buoy; only the station and the buoy can check who signed it (ADR-0016). */
export function UploadFirmwareDialog({ buoy, onClose, onUploaded }: UploadFirmwareDialogProps) {
  const { show } = useToast();
  const picker = useRef<HTMLInputElement>(null);
  const [bundle, setBundle] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      const { job } = await api.uploadFirmware(buoy.buoy_id, file);
      show({ tone: "ok", title: `${job.version} uploaded` });
      onUploaded();
      onClose();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Not uploaded.");
      setBusy(false);
    }
  }

  return (
    <Dialog open title={`Upload firmware for ${buoy.label}`} onClose={onClose}
      footer={<><Key onClick={onClose}>Cancel</Key><Key variant="primary" disabled={busy || !bundle} onClick={() => bundle && void upload(bundle)}>Upload</Key></>}>
      <div className="sc-dialog__body">
        <input ref={picker} className="sc-visually-hidden" type="file" accept=".scoutfw" tabIndex={-1} aria-label="Signed bundle"
          onChange={(event) => { setBundle(event.target.files?.[0] ?? null); setError(""); }} />
        <div className="sc-fieldset">
          <span className="sc-fieldset__label"><span className="sc-tag">Signed bundle</span></span>
          <span className="sc-row">
            <Key data-autofocus="" onClick={() => picker.current?.click()}>Choose file</Key>
            <span>{bundle?.name ?? "No file chosen"}</span>
          </span>
          <span className="sc-help">The .scoutfw file that <code>ota_release.py</code> makes, with a version above the one the buoy runs.</span>
        </div>
        <p className="sc-help">The console checks that the file is whole and meant for this buoy. It cannot check the signature; the station and the buoy do, and refuse a bundle your team did not sign.</p>
        <p className="sc-help">It replaces an update the buoy has not accepted yet.</p>
        {error && <Banner tone="failed">{error}</Banner>}
      </div>
    </Dialog>
  );
}

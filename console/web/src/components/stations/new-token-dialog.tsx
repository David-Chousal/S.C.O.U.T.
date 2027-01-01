"use client";

import { useState, type FormEvent } from "react";
import { Banner } from "@/components/feedback/banner";
import { Dialog } from "@/components/overlays/dialog";
import { FirstContact } from "@/components/status/first-contact";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";

interface Created {
  id: string;
  name: string;
  token: string;
}

interface NewTokenDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

/** When one shore station was last heard, or null if never. */
function stationHeard(id: string): Promise<number | null> {
  return api.devices().then((list) => list.devices.find((device) => device.id === id)?.last_seen_at ?? null);
}

/** Make a shore station's token: name it, copy the token (shown once), then watch it check in. */
export function NewTokenDialog({ open, onClose, onCreated }: NewTokenDialogProps) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<Created | null>(null);

  function close() {
    setName("");
    setError("");
    setCreated(null);
    onClose();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      setCreated(await api.createDevice(name.trim()));
      setError("");
      onCreated();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The console did not answer.");
    } finally {
      setSaving(false);
    }
  }

  if (created) {
    return (
      <Dialog open={open} title={`Token for ${created.name}`} onClose={close}
        footer={<Key variant="primary" onClick={close} data-autofocus>Done</Key>}>
        <Banner tone="info" icon="lock"><strong>Copy it now</strong>: it is shown only once.
          <code className="sc-secret">{created.token}</code></Banner>
        <FirstContact key={created.id} read={() => stationHeard(created.id)} onHeard={onCreated}
          waiting={<>Flash the station with this token and power it on; it checks in as soon as it joins WiFi.</>} />
      </Dialog>
    );
  }

  return (
    <Dialog open={open} title="Add a shore station" onClose={close}
      footer={<><Key onClick={close}>Cancel</Key><Key type="submit" form="station-token-form" variant="primary" disabled={saving || !name.trim()}>{saving ? "Adding…" : "Add station"}</Key></>}>
      <form id="station-token-form" className="sc-fieldset" onSubmit={onSubmit}>
        {error && <Banner tone="failed"><strong>Not added.</strong> {error}</Banner>}
        <div className="sc-fieldset">
          <span className="sc-fieldset__label"><label className="sc-tag" htmlFor="new-token-name">Shore station name</label></span>
          <input id="new-token-name" className="sc-input" maxLength={60} required data-autofocus placeholder="e.g. Kaneohe shore"
            value={name} onChange={(event) => setName(event.target.value)} />
          <span className="sc-help">You get a token to paste into the station, which it uses to send readings and fetch settings. The buoys&rsquo;
            radio keys stay on the station and never come here.</span>
        </div>
      </form>
    </Dialog>
  );
}

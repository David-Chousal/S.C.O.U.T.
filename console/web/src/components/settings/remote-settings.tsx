"use client";

import { GUEST_LOCK } from "@/lib/session";
import { useState, type FormEvent } from "react";
import { useToast } from "@/components/feedback/toaster";
import { SignalMeter } from "@/components/status/signal-meter";
import { ConfirmKey } from "@/components/ui/confirm-key";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { Buoy, CountState, Estimates, RemoteSetting } from "@/lib/api/types";
import { lifeFor, months } from "@/lib/format";
import { TransmitConfirm } from "./transmit-confirm";
import { BuoyNameRow } from "./buoy-name-row";
import { RemoteSettingRow } from "./remote-setting-row";
import { SettingsRow, SettingsSection } from "./settings-card";

export const SETTINGS_SIGNAL: Record<CountState, { state: "ok" | "stale" | "failed"; lit: number; word: string; detail: string }> = {
  confirmed: { state: "ok", lit: 4, word: "In sync", detail: "The buoy confirmed it runs exactly these settings." },
  default: { state: "ok", lit: 4, word: "Default", detail: "Nothing requested; the buoy runs its firmware defaults." },
  pending: { state: "stale", lit: 2, word: "Pending", detail: "Sent after the buoy's next packet; confirmed when its digest matches." },
  unreported: { state: "stale", lit: 1, word: "Pending", detail: "No v5 packet yet, so the buoy cannot confirm settings. It needs firmware with packet v5." },
  rejected: { state: "failed", lit: 1, word: "Rejected", detail: "The buoy refused the last command (its packet carried CMD_REJECTED)." },
};

/** The slots a count uses (1 → first, 2 → first and last, 3 → all), as scout_tx_slot_mask does. */
const SLOT_INDICES: Record<number, number[]> = { 1: [0], 2: [0, 2], 3: [0, 1, 2] };

/** When a buoy with this count and phase sends, e.g. "00:10 and 16:10 UTC". */
export function sendTimes(slotsSod: number[], txCount: number, phaseH: number): string {
  const times = (SLOT_INDICES[txCount] ?? []).map((i) => {
    const sod = (slotsSod[i] + phaseH * 3600) % 86400;
    return `${String(Math.floor(sod / 3600)).padStart(2, "0")}:${String(Math.floor((sod % 3600) / 60)).padStart(2, "0")}`;
  });
  const joined = times.length > 1 ? `${times.slice(0, -1).join(", ")} and ${times.at(-1)}` : times[0];
  return `${joined} UTC`;
}

/** The keys whose value in `form` differs from what the buoy is asked to run now. */
export function changedKeys(remote: RemoteSetting[], wanted: number[], form: Record<string, number>): string[] {
  return remote.filter((spec, i) => form[spec.key] !== wanted[i]).map((spec) => spec.key);
}

/** How the settings are grouped on the page. One the firmware adds later lands in the last group. */
const GROUPS: readonly { title: string; about: string; keys: readonly string[] }[] = [
  { title: "Schedule", about: "When the buoy sends a packet.", keys: ["tx_count", "slot_phase_h"] },
  { title: "Sampling", about: "How often it measures, and how long it records.", keys: ["sample_interval_min", "audio_clip_s"] },
  { title: "Battery", about: "When it starts saving power, and what it gives up.", keys: ["conserve_mv", "critical_mv", "conserve_every"] },
  { title: "Housing", about: "When a damp housing raises a flag.", keys: ["humidity_alert_pct"] },
];

/** The remote settings under their group titles, every one of them exactly once. */
export function groupSettings(remote: RemoteSetting[]) {
  const known = new Set(GROUPS.flatMap((group) => group.keys));
  const last = GROUPS.length - 1;
  return GROUPS.map((group, i) => ({ ...group, specs: remote.filter((spec) => group.keys.includes(spec.key) || (i === last && !known.has(spec.key))) }))
    .filter((group) => group.specs.length > 0);
}

interface RemoteSettingsProps {
  buoy: Buoy;
  remote: RemoteSetting[];
  slotsSod: number[];
  estimates: Estimates;
  canEdit: boolean;
  onSaved: () => void;
}

/** One buoy's editor: its name, whether it runs what was asked, and its remote settings in groups.
 * Saving sends only the settings that changed; the console refuses a set the buoy would refuse,
 * so a bad combination never reaches the radio. */
export function RemoteSettings({ buoy, remote, slotsSod, estimates, canEdit, onSaved }: RemoteSettingsProps) {
  const { show } = useToast();
  const initial = Object.fromEntries(remote.map((spec, i) => [spec.key, buoy.settings_wanted[i]]));
  const [form, setForm] = useState<Record<string, number>>(initial);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const signal = SETTINGS_SIGNAL[buoy.settings_state];
  const changed = changedKeys(remote, buoy.settings_wanted, form);

  // A new transmit count is confirmed first, with what it does to battery life.
  const fromCount = buoy.settings_wanted[remote.findIndex((spec) => spec.key === "tx_count")];

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (changed.length === 0) {
      show({ tone: "neutral", title: "Nothing to send", detail: "Change a setting first." });
      return;
    }
    if (changed.includes("tx_count")) setConfirming(true);
    else void send();
  }

  async function send() {
    setConfirming(false);
    setSaving(true);
    try {
      await api.requestSettings(buoy.buoy_id, Object.fromEntries(changed.map((key) => [key, form[key]])));
      show({ tone: "ok", title: `Sent ${changed.length} setting${changed.length === 1 ? "" : "s"} for ${buoy.label}`,
        detail: "The shore station sends them after the buoy's next packet." });
      onSaved();
    } catch (failure) {
      show({ tone: "failed", title: "Not saved", detail: failure instanceof Error ? failure.message : undefined });
    } finally {
      setSaving(false);
    }
  }

  async function restore() {
    try {
      await api.restoreDefaults(buoy.buoy_id);
      setForm(Object.fromEntries(remote.map((spec) => [spec.key, spec.default])));
      show({ tone: "ok", title: `${buoy.label} goes back to the firmware defaults` });
      onSaved();
    } catch (failure) {
      show({ tone: "failed", title: "Not restored", detail: failure instanceof Error ? failure.message : undefined });
    }
  }

  const times = sendTimes(slotsSod, form.tx_count, form.slot_phase_h);
  const locked = canEdit ? undefined : GUEST_LOCK;
  return (
    <>
      <SettingsSection title="Buoy" about="What you call it, and whether it runs what you asked.">
        <BuoyNameRow key={buoy.label} buoy={buoy} canEdit={canEdit} onSaved={onSaved} />
        <SettingsRow inline title="Settings on the buoy" help={<>
          {signal.detail}
          <details>
            <summary>Technical details</summary>
            Wanted digest <span className="sc-num">{buoy.settings_digest_wanted}</span> · buoy reports <span className="sc-num">{buoy.settings_digest_reported ?? "not yet"}</span>.
          </details>
        </>}>
          <SignalMeter state={signal.state} lit={signal.lit} word={signal.word} />
        </SettingsRow>
      </SettingsSection>
      <form className="sc-remote-form" aria-label={`${buoy.label} settings`} onSubmit={onSubmit}>
        {groupSettings(remote).map((group) => (
          <SettingsSection key={group.title} title={group.title} about={group.title === "Schedule" ? `${group.about} Now set to ${times}.` : group.about}>
            {group.specs.map((spec) => (
              <RemoteSettingRow key={spec.key} spec={spec} buoyId={buoy.buoy_id} value={form[spec.key]} requested={buoy.settings_requested[spec.key] !== null}
                extra={spec.key === "tx_count" ? `Battery about ${months(lifeFor(estimates, form.tx_count, 2).best)} on 2 D cells (estimate).` : undefined}
                onChange={(value) => setForm((now) => ({ ...now, [spec.key]: value }))} />
            ))}
          </SettingsSection>
        ))}
        <div className="sc-remote-form__actions">
          {changed.length > 0 && <span className="sc-help">{changed.length} unsaved</span>}
          {changed.length > 0 && <button type="button" className="sc-link" onClick={() => setForm(initial)}>Undo</button>}
          <span className="sc-remote-form__keys">
            <ConfirmKey label="Restore defaults" title={`Restore ${buoy.label}'s defaults?`} confirmLabel="Restore defaults" locked={locked} onConfirm={restore}>
              Every setting goes back to the firmware&apos;s default. The buoy picks them up after its next packet.
            </ConfirmKey>
            {/* One primary that always says what it does, with Restore just to its left (David, 2027-01-01). */}
            <Key type="submit" variant="primary" disabled={saving} locked={locked}>{saving ? "Sending…" : "Send to the buoy"}</Key>
          </span>
        </div>
      </form>
      <TransmitConfirm open={confirming} buoyLabel={buoy.label} from={fromCount} to={form.tx_count}
        sendTimes={times} estimates={estimates} onCancel={() => setConfirming(false)} onConfirm={() => void send()} />
    </>
  );
}

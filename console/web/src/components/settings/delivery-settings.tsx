"use client";

import { useState } from "react";
import { useToast } from "@/components/feedback/toaster";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api/client";
import type { AlertDelivery, DeliveryChange } from "@/lib/api/types";
import { useStamp } from "@/lib/preferences-context";
import { SettingsRow, SettingsSection, SettingsSwitch } from "./settings-card";

const RUNNING = -1;
const PAUSES = [
  { value: 0, label: "Not paused" }, { value: 1, label: "For 1 hour" }, { value: 8, label: "For 8 hours" },
  { value: 24, label: "For 1 day" }, { value: 168, label: "For 1 week" },
];
const HOURS = Array.from({ length: 24 }, (_, hour) => ({ value: hour, label: `${String(hour).padStart(2, "0")}:00` }));
const DEFAULT_QUIET = { start: 22, end: 7 };

const localZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

interface DeliverySettingsProps {
  delivery: AlertDelivery;
  reload: () => void;
}

/** When alert emails may reach you, and the Monday summary. Waiting alerts are held, not lost
 * (worker/alerts/delivery.js). */
export function DeliverySettings({ delivery, reload }: DeliverySettingsProps) {
  const stamp = useStamp();
  const { show } = useToast();
  const [busy, setBusy] = useState(false);
  const { quiet, paused_until: pausedUntil } = delivery;

  async function change(next: DeliveryChange) {
    setBusy(true);
    try {
      await api.setAlertDelivery(next);
      reload();
    } catch (failure) {
      show({ tone: "failed", title: "Not changed", detail: failure instanceof Error ? failure.message : undefined });
    } finally {
      setBusy(false);
    }
  }

  // A running pause shows when it ends; choosing again replaces it.
  const pauses = pausedUntil ? [{ value: RUNNING, label: "Paused" }, { ...PAUSES[0], label: "Resume now" }, ...PAUSES.slice(1)] : PAUSES;
  return (
    <SettingsSection title="Schedule" about="Alerts that fire while emails wait are held. If the buoy still needs attention afterwards, they're sent within the hour.">
      <SettingsRow title="Pause alert emails" help={pausedUntil ? `Paused until ${stamp(pausedUntil)}.` : "For planned work, such as a buoy on the bench."}>
        <Select aria-label="Pause alert emails" disabled={busy} value={pausedUntil ? RUNNING : 0} options={pauses}
          onChange={(hours) => void change({ pause_hours: hours })} />
      </SettingsRow>
      <SettingsSwitch title="Quiet hours" help={quiet ? `Every day, ${quiet.zone.replace(/_/g, " ")} time.` : "Hold alert emails overnight."} checked={quiet !== null} disabled={busy}
        onChange={(on) => void change({ quiet: on ? { ...DEFAULT_QUIET, zone: localZone() } : null })} />
      {quiet && (
        <>
          <SettingsRow title="Quiet from">
            <Select aria-label="Quiet hours start" value={quiet.start} disabled={busy} options={HOURS.filter((h) => h.value !== quiet.end)}
              onChange={(start) => void change({ quiet: { ...quiet, start } })} />
          </SettingsRow>
          <SettingsRow title="Quiet until">
            <Select aria-label="Quiet hours end" value={quiet.end} disabled={busy} options={HOURS.filter((h) => h.value !== quiet.start)}
              onChange={(end) => void change({ quiet: { ...quiet, end } })} />
          </SettingsRow>
        </>
      )}
      <SettingsSwitch title="Weekly summary" help="Mondays at 10:30 UTC: each buoy's readings, battery and alerts for the week." checked={delivery.weekly_summary} disabled={busy}
        onChange={(on) => void change({ weekly_summary: on })} />
    </SettingsSection>
  );
}

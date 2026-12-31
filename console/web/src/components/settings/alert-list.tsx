"use client";

import { useState } from "react";
import { Banner } from "@/components/feedback/banner";
import { useToast } from "@/components/feedback/toaster";
import { ActionMenu } from "@/components/overlays/action-menu";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { AlertRule, AlertsView } from "@/lib/api/types";
import { useStamp } from "@/lib/preferences-context";
import { AlertDialog, type AlertBuoy } from "./alert-dialog";
import { SettingsSection } from "./settings-card";

interface AlertListProps {
  data: AlertsView;
  buoys: readonly AlertBuoy[];
  /** The team's alerts, or this person's own. */
  team: boolean;
  /** Members see the team's alerts; only admins change them. */
  canEdit: boolean;
  reload: () => void;
}

const message = (failure: unknown) => (failure instanceof Error ? failure.message : "The console did not answer.");

const WORDS = {
  own: { title: "Your alerts", about: "Only you get these. Each emails you once until it clears, plus any reminders you set.", add: "Add alert",
    empty: "No alerts yet. Add one to get an email when a buoy or shore station needs attention.",
    off: "Your own alerts are off, so none of these send. Turn them on above.",
    after: "You stop getting emails for" },
  team: { title: "Team alerts", about: "Every member and admin gets these. Each emails once until it clears, plus any reminders.", add: "Add team alert",
    empty: "No team alerts yet.",
    off: "Team alerts are off for you. The rest of the team still gets them.",
    after: "Everyone stops getting emails for" },
};

/** The team's alerts or your own: each with its switch and a ⋯ menu to edit or delete it. Adding and editing happen
 * in one dialog; deleting asks first (the 2026-12-08 interaction rules). */
export function AlertList({ data, buoys, team, canEdit, reload }: AlertListProps) {
  const { show } = useToast();
  const [editor, setEditor] = useState<"new" | AlertRule | null>(null);
  const [deleting, setDeleting] = useState<AlertRule | null>(null);
  const [busy, setBusy] = useState(false);
  const words = team ? WORDS.team : WORDS.own;
  const rules = data.rules.filter((rule) => rule.team === team);
  const isOn = team ? data.team_enabled : data.enabled;
  const nameOf = (id: number) => buoys.find((b) => b.buoy_id === id)?.label ?? `SCOUT-${String(id).padStart(2, "0")}`;

  async function run(work: () => Promise<unknown>, failed: string) {
    setBusy(true);
    try {
      await work();
      reload();
    } catch (failure) {
      show({ tone: "failed", title: failed, detail: message(failure) });
    } finally {
      setBusy(false);
    }
  }

  async function remove(rule: AlertRule) {
    await run(() => api.deleteAlertRule(rule.id), "Alert not deleted");
    setDeleting(null);
  }

  return (
    <SettingsSection title={words.title} about={words.about}
      action={canEdit ? <Key icon="plus" onClick={() => setEditor("new")}>{words.add}</Key> : undefined}>
      {!isOn && rules.length > 0 && <Banner tone="caution">{words.off}</Banner>}
      {rules.length === 0
        ? <p className="sc-setcard__body">{words.empty}{team && (canEdit ? " Add one for anything everybody should know about, such as a silent buoy." : " An admin can add them.")}</p>
        : (
          <ul className="sc-alerts" aria-label={words.title}>
            {rules.map((rule) => (
              <AlertRow key={rule.id} rule={rule} nameOf={nameOf} busy={busy} canEdit={canEdit} onEdit={() => setEditor(rule)} onDelete={() => setDeleting(rule)}
                onToggle={(enabled) => run(() => api.updateAlertRule(rule.id, { enabled }), "Alert not changed")} />
            ))}
          </ul>
        )}
      {editor && (
        <AlertDialog catalog={data} buoys={buoys} rule={editor === "new" ? null : editor} team={team} onClose={() => setEditor(null)}
          onSaved={() => { show({ tone: "ok", title: editor === "new" ? "Alert added" : "Alert saved" }); setEditor(null); reload(); }} />
      )}
      <Dialog open={deleting !== null} confirm title="Delete this alert?" onClose={() => setDeleting(null)}
        footer={<>
          <Key onClick={() => setDeleting(null)}>Cancel</Key>
          <Key variant="danger" disabled={busy} data-autofocus onClick={() => deleting && void remove(deleting)}>Delete alert</Key>
        </>}>
        <p>{words.after} &ldquo;{deleting?.description}&rdquo;. Its past alerts stay under Recent alerts.</p>
      </Dialog>
    </SettingsSection>
  );
}

interface AlertRowProps {
  rule: AlertRule;
  nameOf: (id: number) => string;
  busy: boolean;
  canEdit: boolean;
  onToggle: (enabled: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

function AlertRow({ rule, nameOf, busy, canEdit, onToggle, onEdit, onDelete }: AlertRowProps) {
  const stamp = useStamp();
  const firing = rule.enabled ? rule.firing_on : [];
  return (
    <li className="sc-setrow sc-setrow--inline">
      <div className="sc-setrow__text">
        <span className="sc-setrow__title">{rule.description}</span>
        <span className="sc-help">{rule.kind === "station" ? "Any shore station" : rule.buoy_id === null ? "Any buoy" : nameOf(rule.buoy_id)}{rule.remind_hours ? ` · reminds every ${rule.remind_hours} h` : ""}</span>
        {firing.map(({ buoy_id, station, since }) => (
          <span key={station ?? buoy_id} className="sc-help sc-setrow__firing">Firing on {station ?? nameOf(buoy_id ?? 0)}{since ? ` since ${stamp(since)}` : ""}</span>
        ))}
      </div>
      {!canEdit && !rule.enabled && <span className="sc-setrow__value">Off</span>}
      {canEdit && <span className="sc-alerts__controls">
        <label className="sc-switch">
          <input type="checkbox" role="switch" aria-label={`${rule.description}: on`} checked={rule.enabled} disabled={busy}
            onChange={(event) => onToggle(event.target.checked)} />
        </label>
        <ActionMenu label={`${rule.description} actions`} items={[
          { label: "Edit", onSelect: onEdit },
          { label: "Delete", icon: "trash", danger: true, onSelect: onDelete },
        ]} />
      </span>}
    </li>
  );
}

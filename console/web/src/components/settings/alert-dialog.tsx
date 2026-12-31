"use client";

import { useId, useState, type FormEvent } from "react";
import { Banner } from "@/components/feedback/banner";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api/client";
import type { AlertRule, AlertsView } from "@/lib/api/types";
import { draftOfPreset, draftOfRule, emptyDraft, inputOf } from "./alert-draft";
import { AlertFields } from "./alert-fields";

export interface AlertBuoy {
  buoy_id: number;
  label: string;
  disconnected_at?: number | null;
}

interface AlertDialogProps {
  catalog: AlertsView;
  buoys: readonly AlertBuoy[];
  /** The alert to edit, or null to add one. */
  rule: AlertRule | null;
  /** For the whole team, not just this person. */
  team: boolean;
  onClose: () => void;
  onSaved: () => void;
}

/** Connected buoys, plus the one this alert already watches even if it is disconnected, so
 * editing never shows an empty field. */
function buoyOptions(buoys: readonly AlertBuoy[], current: number | null) {
  const missing = current !== null && !buoys.some((b) => b.buoy_id === current);
  return [
    { value: "any" as const, label: "Any buoy" },
    ...buoys.filter((b) => !b.disconnected_at || b.buoy_id === current)
      .map((b) => ({ value: b.buoy_id, label: b.disconnected_at ? `${b.label} (disconnected)` : b.label })),
    ...(missing ? [{ value: current, label: `SCOUT-${String(current).padStart(2, "0")}` }] : []),
  ];
}

const OWN = "own";

/** Adds or edits one alert. Presets fill the form in; nothing is saved until the person saves, and
 * a refused save keeps the dialog open with the reason. */
export function AlertDialog({ catalog, buoys, rule, team, onClose, onSaved }: AlertDialogProps) {
  const formId = useId();
  const [draft, setDraft] = useState(() => (rule ? draftOfRule(rule) : emptyDraft(catalog)));
  const [preset, setPreset] = useState(OWN);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  function start(id: string) {
    const chosen = catalog.presets.find((p) => p.id === id);
    setPreset(id);
    setProblem("");
    setDraft(chosen ? draftOfPreset(chosen, catalog) : emptyDraft(catalog));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = inputOf(draft);
    if (typeof input === "string") return setProblem(input);
    setProblem("");
    setBusy(true);
    try {
      if (rule) await api.updateAlertRule(rule.id, input);
      else await api.createAlertRule({ ...input, team });
      onSaved();
    } catch (failure) {
      setProblem(failure instanceof Error ? failure.message : "The console did not answer. Try again.");
      setBusy(false);
    }
  }

  const noun = team ? "team alert" : "alert";
  return (
    <Dialog open title={rule ? `Edit ${noun}` : `Add ${noun}`} onClose={onClose}
      footer={<><Key onClick={onClose}>Cancel</Key><Key variant="primary" type="submit" form={formId} disabled={busy}>{rule ? "Save changes" : `Add ${noun}`}</Key></>}>
      <form className="sc-alert-builder" id={formId} onSubmit={submit}>
        {team && <p>Emails every member and admin, except anyone who turned team alerts off for themselves.</p>}
        {!rule && (
          <div className="sc-fieldset">
            <span className="sc-fieldset__label"><span className="sc-tag">Start from</span></span>
            <Select aria-label="Start from" data-autofocus="" value={preset} onChange={start}
              options={[{ value: OWN, label: "Your own settings" }, ...catalog.presets.map((p) => ({ value: p.id, label: p.label }))]} />
            {draft.source && <span className="sc-help">{draft.source}</span>}
          </div>
        )}
        <AlertFields catalog={catalog} buoyOptions={buoyOptions(buoys, rule?.buoy_id ?? null)} draft={draft} onDraft={setDraft} />
        {problem && <Banner tone="failed">{problem}</Banner>}
      </form>
    </Dialog>
  );
}

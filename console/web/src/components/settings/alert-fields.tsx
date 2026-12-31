"use client";

import { Select } from "@/components/ui/select";
import type { AlertKind, AlertsView } from "@/lib/api/types";
import { DEFAULT_BLEACHING_LEVEL, KINDS, OPS, type Draft } from "./alert-draft";

interface AlertFieldsProps {
  catalog: AlertsView;
  buoyOptions: readonly { value: number | "any"; label: string }[];
  draft: Draft;
  onDraft: (draft: Draft) => void;
}

/** One alert's fields: what it watches, the condition and value in the reading's unit, which buoy (or any station),
 * and an optional reminder. */
export function AlertFields({ catalog, buoyOptions, draft, onDraft }: AlertFieldsProps) {
  const set = (patch: Partial<Draft>) => onDraft({ ...draft, ...patch, source: patch.source ?? draft.source });
  const unit = catalog.metrics.find((m) => m.key === draft.metric)?.unit ?? "";

  function pickKind(kind: AlertKind) {
    const metric = kind === "flag" ? catalog.flags[0]?.key ?? "" : kind === "threshold" ? catalog.metrics[0]?.key ?? "" : "";
    set({ kind, metric, value: kind === "bleaching" ? DEFAULT_BLEACHING_LEVEL : "", source: "" });
  }

  return (
    <div className="sc-settings-form sc-alert-form">
      <div className="sc-fieldset sc-settings-form__wide">
        <span className="sc-fieldset__label"><span className="sc-tag">Alert when</span></span>
        <Select aria-label="Alert when" data-autofocus="" value={draft.kind} options={KINDS} onChange={pickKind} />
      </div>
      {draft.kind === "threshold" && <>
        <div className="sc-fieldset">
          <span className="sc-fieldset__label"><span className="sc-tag">Reading</span></span>
          <Select aria-label="Reading" value={draft.metric}
            options={catalog.metrics.map((m) => ({ value: m.key, label: m.unit ? `${m.label} (${m.unit})` : m.label }))}
            onChange={(metric) => set({ metric })} />
        </div>
        <div className="sc-fieldset">
          <span className="sc-fieldset__label"><span className="sc-tag">Condition</span></span>
          <span className="sc-row sc-alert-form__value">
            <Select aria-label="Condition" value={draft.op} options={OPS} onChange={(op) => set({ op })} />
            {/* The unit sits inside the field, not after it (audit 2, P2-58). */}
            <span className="sc-input-wrap sc-input-wrap--unit">
              <input className="sc-input sc-num" aria-label={`Value in ${unit}`} inputMode="decimal" value={draft.value}
                placeholder="Value" onChange={(event) => set({ value: event.target.value })} />
              {unit && <span className="sc-input-wrap__end" aria-hidden="true">{unit}</span>}
            </span>
          </span>
        </div>
      </>}
      {draft.kind === "flag" && (
        <div className="sc-fieldset sc-settings-form__wide">
          <span className="sc-fieldset__label"><span className="sc-tag">Flag</span></span>
          <Select aria-label="Flag" value={draft.metric}
            options={catalog.flags.map((f) => ({ value: f.key, label: `${f.label} · ${f.key}` }))} onChange={(metric) => set({ metric })} />
        </div>
      )}
      {draft.kind === "bleaching" && (
        <div className="sc-fieldset sc-settings-form__wide">
          <span className="sc-fieldset__label"><span className="sc-tag">At or above</span></span>
          <Select aria-label="Bleaching alert level" value={draft.value || DEFAULT_BLEACHING_LEVEL}
            options={catalog.bleachingLevels.map((level) => ({ value: String(level.value), label: level.label }))}
            onChange={(value) => set({ value })} />
          <span className="sc-help">NOAA Coral Reef Watch&apos;s level for the buoy&apos;s newest daily mean. Needs the buoy&apos;s MMM, set on its page under Heat stress.</span>
        </div>
      )}
      {(draft.kind === "silence" || draft.kind === "station") && (
        <label className="sc-fieldset sc-settings-form__wide">
          <span className="sc-fieldset__label"><span className="sc-tag">{draft.kind === "station" ? "Offline for" : "Quiet for"}</span></span>
          <span className="sc-input-wrap sc-input-wrap--unit">
            <input className="sc-input sc-num" aria-label={draft.kind === "station" ? "Hours without a check-in" : "Hours without a packet"} inputMode="numeric" value={draft.value}
              placeholder="Set hours" onChange={(event) => set({ value: event.target.value })} />
            <span className="sc-input-wrap__end" aria-hidden="true">h</span>
          </span>
        </label>
      )}
      {/* A station rule watches every shore station, so there is no buoy to pick. */}
      {draft.kind !== "station" && (
        <div className="sc-fieldset">
          <span className="sc-fieldset__label"><span className="sc-tag">Buoy</span></span>
          <Select aria-label="Buoy" value={draft.buoy} options={buoyOptions} onChange={(buoy) => set({ buoy })} />
        </div>
      )}
      <label className="sc-fieldset">
        <span className="sc-fieldset__label"><span className="sc-tag">Remind every</span></span>
        <span className="sc-input-wrap sc-input-wrap--unit">
          <input className="sc-input sc-num" aria-label="Remind every (hours)" inputMode="numeric" value={draft.remind}
            onChange={(event) => set({ remind: event.target.value })} />
          <span className="sc-input-wrap__end" aria-hidden="true">h</span>
        </span>
        <span className="sc-help">While it stays in breach. Leave it empty to email once per breach.</span>
      </label>
    </div>
  );
}

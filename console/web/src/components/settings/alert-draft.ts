import type { AlertKind, AlertPreset, AlertRule, AlertRuleInput, AlertsView } from "@/lib/api/types";

export interface Draft {
  buoy: number | "any";
  kind: AlertKind;
  metric: string;
  op: "above" | "below";
  value: string;
  remind: string;
  /** Where a preset's number came from, shown under the form. */
  source?: string;
}

export const KINDS: readonly { value: AlertKind; label: string }[] = [
  { value: "threshold", label: "A reading crosses a value" },
  { value: "flag", label: "A firmware flag appears" },
  { value: "bleaching", label: "Heat stress reaches a bleaching alert level" },
  { value: "silence", label: "The buoy goes quiet" },
  { value: "station", label: "A shore station goes offline" },
];
// Alert Level 1 (DHW ≥ 4, risk of reef-wide bleaching): the level a new bleaching rule starts at.
export const DEFAULT_BLEACHING_LEVEL = "3";
export const OPS = [{ value: "above", label: "above" }, { value: "below", label: "below" }] as const;

export const emptyDraft = (catalog: Pick<AlertsView, "metrics" | "flags">): Draft => ({
  buoy: "any", kind: "threshold", metric: catalog.metrics[0]?.key ?? "", op: "above", value: "", remind: "",
});

export function draftOfPreset(preset: AlertPreset, catalog: Pick<AlertsView, "metrics" | "flags">): Draft {
  return {
    ...emptyDraft(catalog), kind: preset.kind, metric: preset.metric ?? (preset.kind === "flag" ? catalog.flags[0]?.key ?? "" : catalog.metrics[0]?.key ?? ""),
    op: preset.op ?? "above", value: preset.value === null ? "" : String(preset.value), source: preset.source,
  };
}

export function draftOfRule(rule: AlertRule): Draft {
  return {
    buoy: rule.buoy_id ?? "any", kind: rule.kind, metric: rule.metric ?? "", op: rule.op ?? "above",
    value: rule.value === null ? "" : String(rule.value), remind: rule.remind_hours === null ? "" : String(rule.remind_hours),
  };
}

/** The draft as the API takes it, or a sentence saying what is missing. */
export function inputOf(draft: Draft): AlertRuleInput | string {
  const value = draft.value.trim() === "" ? NaN : Number(draft.value);
  const remind = draft.remind.trim() === "" ? null : Number(draft.remind);
  if (remind !== null && !(Number.isInteger(remind) && remind >= 1)) return "Remind every whole number of hours, or leave it empty.";
  const base = { buoy_id: draft.buoy === "any" ? null : draft.buoy, remind_hours: remind };
  if (draft.kind === "flag") return { ...base, kind: "flag", metric: draft.metric, op: null, value: null };
  if (draft.kind === "bleaching") {
    if (!(Number.isInteger(value) && value >= 1)) return "Pick the bleaching alert level that should email you.";
    return { ...base, kind: "bleaching", metric: null, op: null, value };
  }
  if (!Number.isFinite(value)) return draft.kind === "silence" ? "Give the number of quiet hours." : draft.kind === "station" ? "Give the number of hours offline." : "Give the value to compare against.";
  if (draft.kind === "station") return { ...base, buoy_id: null, kind: "station", metric: null, op: null, value };
  if (draft.kind === "silence") return { ...base, kind: "silence", metric: null, op: null, value };
  return { ...base, kind: "threshold", metric: draft.metric, op: draft.op, value };
}

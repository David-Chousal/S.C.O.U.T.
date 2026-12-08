"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import type { Buoy } from "@/lib/api/types";
import type { PageSetup } from "@/lib/report/page";
import { isValidCustom, RANGE_OPTIONS, type ReportRange, type ReportVariables } from "@/lib/report/variables";

const RANGE_WORDS: Record<string, string> = {
  "24h": "Last 24 hours", "7d": "Last 7 days", "30d": "Last 30 days", "90d": "Last 90 days", "1y": "Last year", all: "All history", custom: "Custom dates",
};
const ZONES = [{ value: "utc", label: "UTC" }, { value: "local", label: "Local" }] as const;
const PAGES = [
  { value: "letter-portrait", label: "Letter, portrait" }, { value: "letter-landscape", label: "Letter, landscape" },
  { value: "a4-portrait", label: "A4, portrait" }, { value: "a4-landscape", label: "A4, landscape" },
] as const;
type PageValue = (typeof PAGES)[number]["value"];

/** The presets in words ("Last 7 days"), the same as the Dashboard's filter. */
const RANGE_LABELS = RANGE_OPTIONS.map((o) => ({ value: o.value, label: RANGE_WORDS[o.value] ?? o.label }));

const toggled = <T,>(list: readonly T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

interface BuoyPickProps {
  buoys: Pick<Buoy, "buoy_id" | "label">[];
  picked: readonly number[];
  onChange: (buoys: number[]) => void;
  label?: string;
}

/** Buoys as joined keys that latch independently: any number can be on. */
export function BuoyPick({ buoys, picked, onChange, label = "Buoys" }: BuoyPickProps) {
  return (
    <div className="sc-seg sc-seg--sm" role="group" aria-label={label}>
      {buoys.map((b) => (
        <button key={b.buoy_id} type="button" aria-pressed={picked.includes(b.buoy_id)}
          onClick={() => onChange(buoys.map((x) => x.buoy_id).filter((id) => toggled(picked, b.buoy_id).includes(id)))}>
          {b.label}
        </button>
      ))}
    </div>
  );
}

interface RangePickProps { range: ReportRange; onChange: (range: ReportRange) => void; label?: string }

/** 24 h, 7 d, 30 d or a custom span of whole days. */
export function RangePick({ range, onChange, label = "Date range" }: RangePickProps) {
  const [problem, setProblem] = useState("");
  // A cleared or half-typed date input reports "", and a day past the other end would reverse
  // the range: keep the last good range, and say why the edit did not take.
  const setDay = (key: "from" | "to", value: string) => {
    const next = { ...range, [key]: value };
    if (value && isValidCustom(next)) {
      setProblem("");
      onChange(next);
    } else {
      setProblem(value ? "The first day must not be after the last; the range is unchanged." : "Pick a whole day; the range is unchanged.");
    }
  };
  return (
    <div className="sc-report-range">
      <Select aria-label={label} value={range.preset} options={RANGE_LABELS} onChange={(preset) => onChange({ ...range, preset })} />
      {range.preset === "custom" && (
        <span className="sc-report-range__days">
          <input className="sc-input" type="date" aria-label="From" value={range.from} max={range.to} onChange={(e) => setDay("from", e.target.value)} />
          <span aria-hidden="true">–</span>
          <input className="sc-input" type="date" aria-label="To" value={range.to} min={range.from} onChange={(e) => setDay("to", e.target.value)} />
        </span>
      )}
      {range.preset === "custom" && problem && <span className="sc-help sc-report-range__problem" role="alert">{problem}</span>}
    </div>
  );
}

interface ReportToolbarProps {
  title: ReactNode;
  buoys: Pick<Buoy, "buoy_id" | "label">[];
  variables: ReportVariables;
  onVariables: (variables: ReportVariables) => void;
  page: PageSetup;
  onPage: (page: PageSetup) => void;
  /** Undo, CSV, Print, Download PDF: whatever the builder offers at this step. */
  actions: ReactNode;
}

/** "SCOUT-01, SCOUT-02 · 7 d · UTC · Letter, portrait": the settings at a glance. */
export function settingsSummary(buoys: Pick<Buoy, "buoy_id" | "label">[], variables: ReportVariables, pageValue: string): string {
  const picked = buoys.filter((b) => variables.buoys.includes(b.buoy_id)).map((b) => b.label);
  const who = picked.length === 0 ? "No buoys" : picked.length > 2 ? `${picked.length} buoys` : picked.join(", ");
  const range = variables.range.preset === "custom" ? `${variables.range.from} to ${variables.range.to}`
    : RANGE_WORDS[variables.range.preset] ?? "";
  const paper = PAGES.find((p) => p.value === pageValue)?.label ?? "";
  return [who, range, variables.zone === "utc" ? "UTC" : "Local", paper].join(" · ");
}

/** The report-wide controls: every block takes these unless it overrides them. */
export function ReportToolbar({ title, buoys, variables, onVariables, page, onPage, actions }: ReportToolbarProps) {
  const pageValue = `${page.size}-${page.orientation}` as PageValue;
  return (
    <div className="sc-report-bar" role="toolbar" aria-label="Report">
      <div className="sc-report-bar__title">{title}</div>
      {/* One compact group that opens below the bar, so the bar stays on one row (audit 1, RP1). */}
      <details className="sc-report-settings">
        {/* A fixed label, so the key never changes width as settings change; the summary is its tooltip (pic 6). */}
        <summary className="sc-input sc-input--select sc-input--filter" title={settingsSummary(buoys, variables, pageValue)}>
          <Icon name="settings" />
          <span className="sc-input--select__value">Report settings</span>
          <Icon name="chevron-down" />
        </summary>
        <div className="sc-report-settings__panel">
          <span className="sc-report-settings__label">Buoys</span>
          <BuoyPick buoys={buoys} picked={variables.buoys} onChange={(picked) => onVariables({ ...variables, buoys: picked })} />
          <span className="sc-report-settings__label">Dates</span>
          <RangePick range={variables.range} onChange={(range) => onVariables({ ...variables, range })} />
          <span className="sc-report-settings__label">Time zone</span>
          <Segmented size="sm" label="Time zone" options={ZONES} value={variables.zone} onChange={(zone) => onVariables({ ...variables, zone })} />
          <span className="sc-report-settings__label">Paper</span>
          <Select aria-label="Page size" value={pageValue} options={PAGES}
            onChange={(value) => { const [size, orientation] = value.split("-") as [PageSetup["size"], PageSetup["orientation"]]; onPage({ size, orientation }); }} />
        </div>
      </details>
      <div className="sc-report-bar__actions">{actions}</div>
    </div>
  );
}

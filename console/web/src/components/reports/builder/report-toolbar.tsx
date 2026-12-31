"use client";

import { Fragment, useCallback, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { FadeAway } from "@/components/overlays/fade-away";
import { Dialog } from "@/components/overlays/dialog";
import { useDismiss } from "@/components/overlays/use-popover";
import { Icon } from "@/components/ui/icon";
import { RangePicker } from "@/components/ui/range-picker";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import type { Buoy } from "@/lib/api/types";
import { dayMonth } from "@/lib/format";
import { PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";
import type { PageSetup } from "@/lib/report/page";
import { RANGE_OPTIONS, type RangePreset, type ReportRange, type ReportVariables } from "@/lib/report/variables";

const RANGE_WORDS: Record<string, string> = {
  "24h": "Last 24 hours", "7d": "Last 7 days", "30d": "Last 30 days", "90d": "Last 90 days", "1y": "Last year", all: "All history", custom: "Custom dates",
};
const ZONES = [{ value: "utc", label: "UTC" }, { value: "local", label: "Local" }] as const;
const PAGES = [
  { value: "letter-portrait", label: "Letter, portrait" }, { value: "letter-landscape", label: "Letter, landscape" },
  { value: "a4-portrait", label: "A4, portrait" }, { value: "a4-landscape", label: "A4, landscape" },
] as const;
type PageValue = (typeof PAGES)[number]["value"];

/** The presets in words ("Last 7 days"), the same as the Dashboard's filter; custom days come from
 * the picker's calendar, not a preset. */
const RANGE_PRESETS = RANGE_OPTIONS.filter((o) => o.value !== "custom").map((o) => ({ value: o.value, label: RANGE_WORDS[o.value] ?? o.label }));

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
    <div className="sc-seg" role="group" aria-label={label}>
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

/** 24 h, 7 d, 30 d... or a custom span of whole days picked on the calendar. */
export function RangePick({ range, onChange, label = "Date range" }: RangePickProps) {
  const custom = range.preset === "custom" ? { from: range.from, to: range.to } : null;
  return (
    <RangePicker label={label} presets={RANGE_PRESETS} preset={custom ? null : range.preset} custom={custom}
      customLabel={custom ? `${dayMonth(Date.parse(`${range.from}T00:00:00Z`))} to ${dayMonth(Date.parse(`${range.to}T00:00:00Z`))}` : undefined} resetTo="7d"
      onPreset={(preset) => onChange({ ...range, preset: preset as RangePreset })}
      onCustom={(from, to) => onChange({ preset: "custom", from, to })} />
  );
}

interface ReportToolbarProps {
  title: ReactNode;
  buoys: Pick<Buoy, "buoy_id" | "label">[];
  variables: ReportVariables;
  onVariables: (variables: ReportVariables) => void;
  page: PageSetup;
  onPage: (page: PageSetup) => void;
  /** Undo, redo and the ⋯ menu. */
  tools: ReactNode;
  /** Save and Download PDF. */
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

type ReportSettingsProps = Pick<ReportToolbarProps, "buoys" | "variables" | "onVariables" | "page" | "onPage">;
/** What the settings open, rendered into <body>: a pick there is still inside them. */
const INSIDE = ".sc-select-list, .sc-rangepick";

/** One key that opens the report's settings: a panel under it, or a sheet on a phone. The key's
 * label is fixed, so it never changes width; the settings in force are its tooltip. */
function ReportSettings({ buoys, variables, onVariables, page, onPage }: ReportSettingsProps) {
  const [open, setOpen] = useState(false);
  const phone = useMediaQuery(PHONE_QUERY);
  const area = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const pageValue = `${page.size}-${page.orientation}` as PageValue;
  useDismiss(open && !phone, [area], useCallback(() => setOpen(false), []), INSIDE);

  function onKeyDown(event: KeyboardEvent) {
    if (phone || !open || event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    setOpen(false);
    triggerRef.current?.focus();
  }

  const rows: [string, ReactNode][] = [
    ["Buoys", <BuoyPick key="buoys" buoys={buoys} picked={variables.buoys} onChange={(picked) => onVariables({ ...variables, buoys: picked })} />],
    ["Dates", <RangePick key="dates" range={variables.range} onChange={(range) => onVariables({ ...variables, range })} />],
    ["Time zone", <Segmented key="zone" label="Time zone" options={ZONES} value={variables.zone} onChange={(zone) => onVariables({ ...variables, zone })} />],
    ["Paper", <Select key="paper" aria-label="Page size" value={pageValue} options={PAGES}
      onChange={(value) => { const [size, orientation] = value.split("-") as [PageSetup["size"], PageSetup["orientation"]]; onPage({ size, orientation }); }} />],
  ];

  return (
    <div className="sc-report-settings" ref={area} onKeyDown={onKeyDown}>
      <button ref={triggerRef} type="button" className="sc-input sc-input--select" title={settingsSummary(buoys, variables, pageValue)}
        aria-haspopup="dialog" aria-expanded={open} aria-controls={open && !phone ? panelId : undefined} onClick={() => setOpen((now) => !now)}>
        <Icon name="settings" />
        <span className="sc-input--select__value">Report settings</span>
        <Icon name="chevron-down" />
      </button>
      {open && !phone && (
        <FadeAway of={panelRef}><div ref={panelRef} id={panelId} role="group" aria-label="Report settings" className="sc-report-settings__panel">
          {rows.map(([label, control]) => <Fragment key={label}><span className="sc-report-settings__label">{label}</span>{control}</Fragment>)}
        </div></FadeAway>
      )}
      <Dialog open={open && phone} title="Report settings" onClose={() => setOpen(false)}>
        <div className="sc-report-settings__sheet">
          {rows.map(([label, control]) => (
            <div key={label} className="sc-fieldset"><span className="sc-fieldset__label"><span className="sc-tag">{label}</span></span>{control}</div>
          ))}
        </div>
      </Dialog>
    </div>
  );
}

/** The report-wide controls: every block takes these unless it overrides them. */
export function ReportToolbar({ title, tools, actions, ...settings }: ReportToolbarProps) {
  return (
    <div className="sc-report-bar" role="toolbar" aria-label="Report">
      <div className="sc-report-bar__title">{title}</div>
      <div className="sc-report-bar__tools">{tools}</div>
      <ReportSettings {...settings} />
      <div className="sc-report-bar__actions">{actions}</div>
    </div>
  );
}

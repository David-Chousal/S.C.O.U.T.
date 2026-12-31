"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { FadeAway } from "@/components/overlays/fade-away";
import { MenuSheet } from "@/components/overlays/menu-sheet";
import { useDismiss, usePopover } from "@/components/overlays/use-popover";
import { todayUtc } from "@/lib/calendar";
import { isInDialog, PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { Icon } from "./icon";
import { MonthCalendar } from "./month-calendar";
import { Select } from "./select";

export interface RangePreset { value: string; label: string }

/** An optional "Time scale" dropdown under the presets: how finely the page draws the range. */
export interface RangeScale { value: string; options: readonly RangePreset[]; onChange: (value: string) => void }

interface RangePickerProps {
  /** The control's accessible name ("Time range"). */
  label: string;
  presets: readonly RangePreset[];
  /** The preset in force, or null while a custom range is. */
  preset: string | null;
  /** The custom range in force, or null. */
  custom: { from: string; to: string } | null;
  /** What the key reads while a custom range is in force ("1 Nov 2026 to 5 Nov 2026"). */
  customLabel?: string;
  onPreset: (value: string) => void;
  /** Leave out where the filter has no custom range: the picker then shows presets only. */
  onCustom?: (from: string, to: string) => void;
  /** The preset "Reset selection" goes back to. */
  resetTo: string;
  scale?: RangeScale;
  /** The first year the calendar offers. */
  firstYear?: number;
  /** The last day that can be picked (UTC); today by default. */
  today?: string;
}

const optionsIn = (list: HTMLElement | null) => (list ? [...list.querySelectorAll<HTMLElement>('[role="option"]')] : []);
/** A dropdown's list is rendered into <body>; a pick there is still a pick inside the picker. */
const INSIDE = ".sc-select-list";

/** A time-range filter: a key naming the range, opening presets with a check by the current one
 * and, where the filter takes custom dates, a month calendar to pick them. Choosing keeps it open;
 * Escape, the key or a click outside closes it. Its edge lines up with the key's: the left edge, or
 * the right where the key sits near the window's right side. On a phone it opens as a sheet from
 * the bottom of the screen, presets above the calendar; inside a sheet it opens in place. */
export function RangePicker({ label, presets, preset, custom, customLabel, onPreset, onCustom, resetTo, scale, firstYear = 2020, today }: RangePickerProps) {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<"start" | "end">("start");
  const [nested, setNested] = useState(false);
  const phone = useMediaQuery(PHONE_QUERY);
  const mode = !phone ? "pop" : nested ? "inline" : "sheet";
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const popId = useId();
  const current = presets.find((p) => p.value === preset);

  // Left edges line up unless the popover would then run past the window: then the right edges do.
  useLayoutEffect(() => {
    if (!open || mode !== "pop") return;
    const key = triggerRef.current?.getBoundingClientRect();
    const width = popRef.current?.getBoundingClientRect().width ?? 0;
    setAlign(key && key.left + width > window.innerWidth - 8 ? "end" : "start");
  }, [open, mode]);
  usePopover(open && mode === "pop", triggerRef, popRef, { align });
  useDismiss(open && mode === "pop", [popRef, triggerRef], useCallback(() => setOpen(false), []), INSIDE);

  useEffect(() => {
    if (!open) return;
    const entries = optionsIn(popRef.current?.querySelector(".sc-rangepick__presets") ?? null);
    // The current preset, else (a custom range) the calendar's day, so no preset looks chosen.
    const day = popRef.current?.querySelector<HTMLElement>('.sc-cal__day[tabindex="0"]');
    (entries.find((e) => e.getAttribute("aria-selected") === "true") ?? day ?? entries[0])?.focus();
  }, [open]);

  function toggle() {
    setNested(isInDialog(triggerRef.current));
    setOpen((now) => !now);
  }

  function onListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const entries = optionsIn(event.currentTarget);
    const index = entries.indexOf(document.activeElement as HTMLElement);
    const moves: Record<string, number> = { ArrowDown: Math.min(index + 1, entries.length - 1), ArrowUp: Math.max(index - 1, 0), Home: 0, End: entries.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    entries[moves[event.key]]?.focus();
  }

  function onPopKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // A dropdown inside handles its own Escape (closing just its list) and marks it handled.
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    setOpen(false);
    triggerRef.current?.focus();
  }

  const picker = (
    <div ref={popRef} id={popId} role={mode === "inline" ? "group" : "dialog"} aria-label={label} onKeyDown={onPopKeyDown}
      className={`sc-rangepick sc-rangepick--${mode}${onCustom ? "" : " sc-rangepick--presets"}`}>
      <div className="sc-rangepick__side">
        <div role="listbox" aria-label="Presets" className="sc-rangepick__presets" onKeyDown={onListKeyDown}>
          {presets.map((p) => <PresetOption key={p.value} preset={p} selected={p.value === preset} onPick={() => { if (p.value !== preset) onPreset(p.value); }} />)}
        </div>
        {scale && <ScaleField scale={scale} />}
      </div>
      {onCustom && (
        <div className="sc-rangepick__custom">
          <MonthCalendar range={custom} today={today ?? todayUtc()} firstYear={firstYear} onPick={onCustom} />
          <button type="button" className="sc-key sc-rangepick__reset" onClick={() => { if (preset !== resetTo) onPreset(resetTo); }}>Reset selection</button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <button ref={triggerRef} type="button" className="sc-input sc-input--select sc-rangepick-key"
        aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? popId : undefined} aria-label={label} onClick={toggle}>
        <Icon name="calendar" />
        <span className="sc-input--select__value">{current?.label ?? customLabel ?? ""}</span>
        <Icon name="chevron-down" />
      </button>
      {open && mode === "inline" && picker}
      {open && mode === "sheet" && <MenuSheet onClose={() => { setOpen(false); triggerRef.current?.focus(); }}>{picker}</MenuSheet>}
      {open && mode === "pop" && <FadeAway of={popRef}>{createPortal(picker, document.body)}</FadeAway>}
    </>
  );
}

function PresetOption({ preset, selected, onPick }: { preset: RangePreset; selected: boolean; onPick: () => void }): ReactNode {
  return (
    <div role="option" aria-selected={selected} aria-checked={selected} tabIndex={-1}
      className="sc-menu__item sc-rangepick__preset" onClick={onPick}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onPick();
      }}>
      {preset.label}
      <Icon name="check" />
    </div>
  );
}

function ScaleField({ scale }: { scale: RangeScale }) {
  const id = useId();
  return (
    <div className="sc-rangepick__scale">
      <label className="sc-rangepick__scale-label" htmlFor={id}>Time scale</label>
      <Select id={id} value={scale.value} options={scale.options} onChange={scale.onChange} className="sc-rangepick__scale-select" />
    </div>
  );
}

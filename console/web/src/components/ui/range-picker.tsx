"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useDismiss, usePopover } from "@/components/overlays/use-popover";
import { todayUtc } from "@/lib/calendar";
import { PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { Icon } from "./icon";
import { MonthCalendar } from "./month-calendar";

export interface RangePreset { value: string; label: string }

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
  /** The first year the calendar offers. */
  firstYear?: number;
  /** The last day that can be picked (UTC); today by default. */
  today?: string;
}

const optionsIn = (list: HTMLElement | null) => (list ? [...list.querySelectorAll<HTMLElement>('[role="option"]')] : []);

/** A time-range filter: a key naming the range, opening presets with a check by the current one
 * and, where the filter takes custom dates, a month calendar to pick them. On a phone it opens as a
 * sheet from the bottom of the screen, presets above the calendar. */
export function RangePicker({ label, presets, preset, custom, customLabel, onPreset, onCustom, resetTo, firstYear = 2020, today }: RangePickerProps) {
  const [open, setOpen] = useState(false);
  const sheet = useMediaQuery(PHONE_QUERY);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const popId = useId();
  const current = presets.find((p) => p.value === preset);
  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  usePopover(open && !sheet, triggerRef, popRef, { align: "start" });
  useDismiss(open, [popRef, triggerRef], useCallback(() => setOpen(false), []));

  useEffect(() => {
    if (!open) return;
    const entries = optionsIn(popRef.current);
    // The current preset, else (a custom range) the calendar's day, so no preset looks chosen.
    const day = popRef.current?.querySelector<HTMLElement>('.sc-cal__day[tabindex="0"]');
    (entries.find((e) => e.getAttribute("aria-selected") === "true") ?? day ?? entries[0])?.focus();
  }, [open]);

  function choose(value: string) {
    close();
    if (value !== preset) onPreset(value);
  }

  function onListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const entries = optionsIn(popRef.current);
    const index = entries.indexOf(document.activeElement as HTMLElement);
    const moves: Record<string, number> = { ArrowDown: Math.min(index + 1, entries.length - 1), ArrowUp: Math.max(index - 1, 0), Home: 0, End: entries.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    entries[moves[event.key]]?.focus();
  }

  function onPopKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    close();
  }

  const calendar = Boolean(onCustom);
  return (
    <>
      <button ref={triggerRef} type="button" className="sc-input sc-input--select sc-input--filter sc-rangepick-key"
        aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? popId : undefined} aria-label={label}
        onClick={() => setOpen((now) => !now)}>
        <Icon name="calendar" />
        <span className="sc-input--select__value">{current?.label ?? customLabel ?? ""}</span>
        <Icon name="chevron-down" />
      </button>
      {open && createPortal(
        <>
          {sheet && <div className="sc-rangepick-scrim" aria-hidden="true" />}
          <div ref={popRef} id={popId} role="dialog" aria-label={label} onKeyDown={onPopKeyDown}
            className={`sc-rangepick${sheet ? " sc-rangepick--sheet" : " sc-rangepick--pop"}${calendar ? "" : " sc-rangepick--presets"}`}>
            <div role="listbox" aria-label="Presets" className="sc-rangepick__presets" onKeyDown={onListKeyDown}>
              {presets.map((p) => {
                const selected = p.value === preset;
                return (
                  <div key={p.value} role="option" aria-selected={selected} aria-checked={selected} tabIndex={-1}
                    className="sc-menu__item sc-rangepick__preset" onClick={() => choose(p.value)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      choose(p.value);
                    }}>
                    {p.label}
                    <Icon name="check" />
                  </div>
                );
              })}
            </div>
            {onCustom && (
              <div className="sc-rangepick__custom">
                <MonthCalendar range={custom} today={today ?? todayUtc()} firstYear={firstYear}
                  onPick={(from, to) => { close(); onCustom(from, to); }} />
                <button type="button" className="sc-key sc-rangepick__reset" onClick={() => choose(resetTo)}>Reset selection</button>
              </div>
            )}
          </div>
        </>,
        document.body,
      )}
    </>
  );
}

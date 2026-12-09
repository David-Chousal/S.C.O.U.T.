"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { addDays, addMonths, dayName, inMonth, MONTH_NAMES, monthGrid, monthOf, ordered, stepMonth, WEEKDAYS, type Month } from "@/lib/calendar";
import { Icon } from "./icon";
import { Select } from "./select";

interface MonthCalendarProps {
  /** The range shown as picked, or null. */
  range: { from: string; to: string } | null;
  /** Called with both ends, in order, once the second day is picked. */
  onPick: (from: string, to: string) => void;
  /** The last day that can be picked; later days are dimmed and disabled. */
  today: string;
  /** The first year the year stepper offers. */
  firstYear: number;
}

const KEY_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

function dayClass(day: string, month: Month, today: string, lo: string | null, hi: string | null): string {
  const names = ["sc-cal__day"];
  if (!inMonth(day, month)) names.push("is-outside");
  if (day === today) names.push("is-today");
  if (lo && hi && day >= lo && day <= hi) names.push("is-in-range");
  if (day === lo || day === hi) names.push("is-end");
  return names.join(" ");
}

/** A month of day keys: the first click starts a range, the second ends it (the same day twice is
 * a one-day range). Arrow keys move a day or a week, Page Up/Down a month. */
export function MonthCalendar({ range, onPick, today, firstYear }: MonthCalendarProps) {
  const [month, setMonth] = useState<Month>(() => monthOf(range?.to ?? today));
  const [anchor, setAnchor] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [focusDay, setFocusDay] = useState(range?.to ?? today);
  const gridRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    gridRef.current?.querySelector<HTMLElement>(`[data-day="${focusDay}"]`)?.focus();
  }, [focusDay, month]);

  const [lo, hi] = anchor ? ordered(anchor, hover ?? anchor) : range ? [range.from, range.to] : [null, null];
  const days = monthGrid(month);
  const lastYear = monthOf(today).year;
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);

  function pick(day: string) {
    if (!anchor) return setAnchor(day);
    const [from, to] = ordered(anchor, day);
    setAnchor(null);
    setHover(null);
    onPick(from, to);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = KEY_STEPS[event.key];
    const monthStep = event.key === "PageUp" ? -1 : event.key === "PageDown" ? 1 : 0;
    if (step === undefined && !monthStep) return;
    event.preventDefault();
    const next = step !== undefined ? addDays(focusDay, step) : shiftByMonth(focusDay, monthStep);
    const target = next > today ? today : next;
    moved.current = true;
    setFocusDay(target);
    if (!inMonth(target, month)) setMonth(monthOf(target));
  }

  return (
    <div className="sc-cal">
      <div className="sc-cal__head">
        <button type="button" className="sc-cal__step" aria-label="Previous month" onClick={() => setMonth(stepMonth(month, -1, firstYear, lastYear))}>
          <Icon name="chevron-left" />
        </button>
        <Select aria-label="Month" variant="filter" listClassName="sc-select-list--check-end" className="sc-cal__select sc-cal__select--month" value={month.month}
          options={MONTH_NAMES.map((name, i) => ({ value: i, label: name }))} onChange={(m) => setMonth({ ...month, month: m })} />
        <Select aria-label="Year" variant="filter" listClassName="sc-select-list--check-end" className="sc-cal__select" value={month.year}
          options={years.map((year) => ({ value: year, label: String(year) }))} onChange={(year) => setMonth({ ...month, year })} />
        <button type="button" className="sc-cal__step" aria-label="Next month" onClick={() => setMonth(stepMonth(month, 1, firstYear, lastYear))}>
          <Icon name="chevron-right" />
        </button>
      </div>
      <div ref={gridRef} className="sc-cal__grid" role="group" aria-label={`${MONTH_NAMES[month.month]} ${month.year}`}
        onKeyDown={onKeyDown} onPointerLeave={() => setHover(null)}>
        {WEEKDAYS.map((weekday) => <span key={weekday} className="sc-cal__weekday" aria-hidden="true">{weekday}</span>)}
        {days.map((day) => (
          <button key={day} type="button" data-day={day} className={dayClass(day, month, today, lo, hi)}
            aria-label={dayName(day)} aria-pressed={day === lo || day === hi} disabled={day > today}
            tabIndex={day === (inMonth(focusDay, month) ? focusDay : days.find((d) => inMonth(d, month))) ? 0 : -1}
            onClick={() => pick(day)} onPointerEnter={() => anchor && setHover(day)} onFocus={() => setFocusDay(day)}>
            {Number(day.slice(8))}
          </button>
        ))}
      </div>
      {anchor && <p className="sc-help sc-cal__hint" role="status">Pick the last day.</p>}
    </div>
  );
}

function shiftByMonth(day: string, months: number): string {
  const target = addMonths(monthOf(day), months);
  const last = Number(new Date(Date.UTC(target.year, target.month + 1, 0)).getUTCDate());
  const date = Math.min(Number(day.slice(8)), last);
  return `${target.year}-${String(target.month + 1).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
}

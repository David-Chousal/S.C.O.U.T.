"use client";

import { useRef, type KeyboardEvent } from "react";

interface SegmentedProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  size?: "sm";
}

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Joined, equal-width options with one chosen, for small choices such as the theme or a time
 * range. A radio group (audit 1, K2): one tab stop on the chosen option, arrow keys move the
 * choice, Home and End jump to the ends. Sized like .sc-key (size "sm" matches Key size="sm"). */
export function Segmented<T extends string>({ label, options, value, onChange, size }: SegmentedProps<T>) {
  const group = useRef<HTMLDivElement>(null);
  const index = Math.max(0, options.findIndex((option) => option.value === value));

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const last = options.length - 1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? last
      : event.key in STEP ? (index + STEP[event.key] + options.length) % options.length : null;
    if (next === null) return;
    event.preventDefault();
    onChange(options[next].value);
    group.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[next]?.focus();
  }

  return (
    <div ref={group} className={size === "sm" ? "sc-seg sc-seg--sm" : "sc-seg"} role="radiogroup" aria-label={label}>
      {options.map((option, i) => (
        <button key={option.value} type="button" role="radio" aria-checked={i === index} tabIndex={i === index ? 0 : -1}
          onClick={() => onChange(option.value)} onKeyDown={onKeyDown}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

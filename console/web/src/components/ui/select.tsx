"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { FadeAway } from "@/components/overlays/fade-away";
import { MenuSheet } from "@/components/overlays/menu-sheet";
import { useDismiss, usePopover } from "@/components/overlays/use-popover";
import { isInDialog, PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { Icon } from "./icon";
import type { IconName } from "./icon-paths";

export interface SelectOption<T extends string | number> {
  value: T;
  label: string;
}

interface SelectProps<T extends string | number> {
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  id?: string;
  disabled?: boolean;
  /** When no <label htmlFor> names it. */
  "aria-label"?: string;
  "aria-describedby"?: string;
  /** Where a dialog puts the focus when it opens. */
  "data-autofocus"?: "";
  className?: string;
  title?: string;
  /** Shown before the value, on a page's view filters. */
  icon?: IconName;
}

const optionsIn = (list: HTMLElement | null) => (list ? [...list.querySelectorAll<HTMLElement>('[role="option"]')] : []);

/** The console's one dropdown: a compact key that opens a list in the menu's style (rendered into <body>, so
 * nothing clips it), with a check by the current choice. Keyboard as a native select: arrows,
 * Home/End, Enter or Space to pick, Escape to close, and typing a letter jumps to it. On a phone
 * the list is a sheet from the bottom, unless the dropdown is itself in one. */
export function Select<T extends string | number>({ value, options, onChange, id, disabled = false, className, title, icon, ...aria }: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [nested, setNested] = useState(false);
  const sheet = useMediaQuery(PHONE_QUERY) && !nested;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const current = options.find((option) => option.value === value);

  usePopover(open && !sheet, triggerRef, listRef, { matchWidth: true });
  useDismiss(open && !sheet, [listRef, triggerRef], useCallback(() => setOpen(false), []));

  useEffect(() => {
    if (!open) return;
    const entries = optionsIn(listRef.current);
    (entries.find((entry) => entry.getAttribute("aria-selected") === "true") ?? entries[0])?.focus();
  }, [open]);

  function show() {
    setNested(isInDialog(triggerRef.current));
    setOpen(true);
  }

  function close(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }

  function pick(next: T) {
    close(true);
    if (next !== value) onChange(next);
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      show();
    }
  }

  function onListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const entries = optionsIn(listRef.current);
    const index = entries.indexOf(document.activeElement as HTMLElement);
    const moves: Record<string, number> = { ArrowDown: Math.min(index + 1, entries.length - 1), ArrowUp: Math.max(index - 1, 0), Home: 0, End: entries.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      entries[moves[event.key]]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      close(false);
    } else if (event.key.length === 1 && /\S/.test(event.key)) {
      const letter = event.key.toLowerCase();
      entries.find((entry) => entry.textContent?.trim().toLowerCase().startsWith(letter))?.focus();
    }
  }

  const list = (
    <div ref={listRef} id={listId} role="listbox" aria-label={aria["aria-label"]}
      aria-labelledby={aria["aria-label"] || !id ? undefined : id} className={`sc-menu ${sheet ? "sc-menu--sheet" : "sc-popover"} sc-select-list`}
      onKeyDown={onListKeyDown}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <div key={String(option.value)} role="option" aria-selected={selected} aria-checked={selected} tabIndex={-1}
            className="sc-menu__item" onClick={() => pick(option.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                pick(option.value);
              }
            }}>
            <Icon name="check" />
            {option.label}
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      <button ref={triggerRef} type="button" id={id} className={`sc-input sc-input--select${className ? ` ${className}` : ""}`}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined} disabled={disabled} title={title}
        aria-label={aria["aria-label"]} aria-describedby={aria["aria-describedby"]} data-autofocus={aria["data-autofocus"]}
        onClick={() => (open ? close(false) : show())} onKeyDown={onTriggerKeyDown}>
        {icon && <Icon name={icon} />}
        <span className="sc-input--select__value">{current?.label ?? ""}</span>
        <Icon name="chevron-down" />
      </button>
      {open && (sheet ? <MenuSheet onClose={() => close(true)}>{list}</MenuSheet> : <FadeAway of={listRef}>{createPortal(list, document.body)}</FadeAway>)}
    </>
  );
}

"use client";

import { createPortal } from "react-dom";
import { FadeAway } from "@/components/overlays/fade-away";
import { MenuSheet } from "@/components/overlays/menu-sheet";
import { Icon } from "./icon";
import type { IconName } from "./icon-paths";
import type { SelectOption } from "./select";
import { useListbox } from "./use-listbox";

interface MultiFilterProps<T extends string> {
  /** What it filters by ("Type"). The key always says this, so it never changes size. */
  label: string;
  icon: IconName;
  /** The first row, which clears the filter ("Everything"). */
  allLabel: string;
  options: readonly SelectOption<T>[];
  /** Empty means no filter. */
  picked: readonly T[];
  onChange: (picked: T[]) => void;
}

/** A list filter that takes any number of choices. Each has a checkbox, where a pick-one
 * list (Select) has a tick, and the list stays open while choosing; how many are
 * on takes the icon's place, and which ones is the key's tooltip. */
export function MultiFilter<T extends string>({ label, icon, allLabel, options, picked, onChange }: MultiFilterProps<T>) {
  const { open, sheet, triggerRef, listRef, listId, toggle, close, onTriggerKeyDown, onListKeyDown } = useListbox();
  const names = options.filter((option) => picked.includes(option.value)).map((option) => option.label);
  const isOn = picked.length > 0;

  const flip = (value: T) => onChange(picked.includes(value) ? picked.filter((v) => v !== value) : [...picked, value]);

  const row = (key: string, text: string, selected: boolean, onPick: () => void) => (
    <div key={key} role="option" aria-selected={selected} aria-checked={selected} tabIndex={-1} className="sc-menu__item" onClick={onPick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onPick();
        }
      }}>
      <span className={`sc-checkbox${selected ? " is-checked" : ""}`} aria-hidden="true" />
      {text}
    </div>
  );

  const list = (
    <div ref={listRef} id={listId} role="listbox" aria-multiselectable="true" aria-label={label}
      className={`sc-menu ${sheet ? "sc-menu--sheet" : "sc-popover"} sc-select-list sc-select-list--multi`} onKeyDown={onListKeyDown}>
      {row("all", allLabel, !isOn, () => onChange([]))}
      <div role="presentation" className="sc-menu__sep" />
      {options.map((option) => row(`option-${option.value}`, option.label, picked.includes(option.value), () => flip(option.value)))}
    </div>
  );

  return (
    <>
      <button ref={triggerRef} type="button" className={`sc-input sc-input--select sc-filter${isOn ? " is-on" : ""}`}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined}
        aria-label={isOn ? `${label}, ${picked.length} selected` : label} title={isOn ? names.join(", ") : undefined}
        onClick={toggle} onKeyDown={onTriggerKeyDown}>
        {isOn ? <span className="sc-filter__count" aria-hidden="true">{picked.length}</span> : <Icon name={icon} />}
        <span className="sc-input--select__value">{label}</span>
        <Icon name="chevron-down" />
      </button>
      {open && (sheet ? <MenuSheet onClose={() => close(true)}>{list}</MenuSheet> : <FadeAway of={listRef}>{createPortal(list, document.body)}</FadeAway>)}
    </>
  );
}

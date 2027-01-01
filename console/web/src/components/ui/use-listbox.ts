"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useDismiss, usePopover } from "@/components/overlays/use-popover";
import { isInDialog, PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";

const optionsIn = (list: HTMLElement | null) => (list ? [...list.querySelectorAll<HTMLElement>('[role="option"]')] : []);

/** Opening, placing and keyboard movement for a key that opens a listbox, shared by Select (pick one)
 * and MultiFilter (pick any): arrows, Home/End, Escape to close, and typing a letter jumps to it. */
export function useListbox() {
  const [open, setOpen] = useState(false);
  const [nested, setNested] = useState(false);
  const sheet = useMediaQuery(PHONE_QUERY) && !nested;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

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

  const toggle = () => (open ? close(false) : show());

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

  return { open, sheet, triggerRef, listRef, listId, toggle, close, onTriggerKeyDown, onListKeyDown };
}

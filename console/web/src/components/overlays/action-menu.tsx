"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon-paths";
import { Key } from "@/components/ui/key";
import { PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { useDismiss, usePopover } from "./use-popover";

interface ActionMenuItemBase {
  label: string;
  icon?: IconName;
  meta?: string;
  danger?: boolean;
  /** Shown but not available right now. */
  disabled?: boolean;
}

/** An item either runs a callback or navigates. */
export type ActionMenuItem = ActionMenuItemBase & ({ onSelect: () => void; href?: never } | { href: string; onSelect?: never });

interface ActionMenuProps {
  /** Names the object, e.g. "Meta Ads actions"; used for the trigger and the menu. */
  label: string;
  items: ActionMenuItem[];
  /** The trigger is shown but switched off (a role that can view but not change). */
  disabled?: boolean;
  /** The trigger's icon: ⋯ by default. */
  icon?: IconName;
  /** "bar": an icon over its label, for the phone bottom bar's More. */
  trigger?: "key" | "bar";
  /** Keep ⋯ even for one action, in a table whose other rows have more, so the column matches. */
  alwaysMenu?: boolean;
}

/** The one action of a row, as a key. */
function SingleAction({ item, label, disabled }: { item: ActionMenuItem; label: string; disabled: boolean }) {
  if (item.href) return <Link className="sc-key" href={item.href} aria-description={label}>{item.label}</Link>;
  return <Key variant={item.danger ? "danger" : "default"} disabled={disabled || item.disabled} aria-description={label} onClick={item.onSelect}>{item.label}</Key>;
}

function menuItems(menu: HTMLElement | null): HTMLElement[] {
  return menu ? [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)')] : [];
}

/** A row's actions behind ⋯, or a plain key when there is only one: a menu of one is a wasted click (David, 2026-12-30).
 * On a phone the menu is an untitled sheet from the bottom; its label is for screen readers only. */
export function ActionMenu({ label, items, disabled = false, icon = "more", trigger = "key", alwaysMenu = false }: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const phone = useMediaQuery(PHONE_QUERY);

  usePopover(open && !phone, triggerRef, menuRef, { align: "end" });
  useDismiss(open && !phone, [menuRef, triggerRef], useCallback(() => setOpen(false), []));

  useEffect(() => {
    if (open) menuItems(menuRef.current)[0]?.focus();
  }, [open, phone]);

  function close(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }

  function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const entries = menuItems(menuRef.current);
    const index = entries.indexOf(document.activeElement as HTMLElement);
    const moves: Record<string, number> = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: entries.length - 1 };
    if (event.key in moves) {
      event.preventDefault();
      entries[(moves[event.key] + entries.length) % entries.length]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      close(false);
    }
  }

  if (trigger === "key" && !alwaysMenu && items.length === 1) return <SingleAction item={items[0]} label={label} disabled={disabled} />;

  const menu = (
    <div ref={menuRef} id={menuId} role="menu" aria-label={label} className={phone ? "sc-menu sc-menu--sheet" : "sc-menu sc-popover"} onKeyDown={onMenuKeyDown}>
      {items.map((item) => {
        const className = item.danger ? "sc-menu__item sc-menu__item--danger" : "sc-menu__item";
        const content = (
          <>
            {item.icon && <Icon name={item.icon} />}
            {item.label}
            {item.meta && <span className="sc-menu__meta">{item.meta}</span>}
          </>
        );
        if (item.href) {
          return <Link key={item.label} role="menuitem" className={className} href={item.href} onClick={() => setOpen(false)}>{content}</Link>;
        }
        return (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            className={className}
            disabled={item.disabled}
            onClick={() => {
              close(true);
              item.onSelect?.();
            }}
          >
            {content}
          </button>
        );
      })}
    </div>
  );

  return (
    <span className="sc-menu-anchor">
      <button
        ref={triggerRef}
        type="button"
        className={trigger === "bar" ? "sc-bottomnav__more" : "sc-key sc-key--icon"}
        aria-label={trigger === "bar" ? undefined : label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        disabled={disabled || items.length === 0}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <Icon name={icon} size={trigger === "bar" ? 20 : 16} />
        {trigger === "bar" && "More"}
      </button>
      {open && createPortal(phone ? (
        <div className="sc-scrim sc-scrim--fixed sc-scrim--menu" onClick={(event) => event.target === event.currentTarget && close(true)}>
          {menu}
        </div>
      ) : menu, document.body)}
    </span>
  );
}

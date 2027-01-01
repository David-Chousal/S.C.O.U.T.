"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { FadeAway } from "@/components/overlays/fade-away";
import { MenuSheet } from "@/components/overlays/menu-sheet";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon-paths";
import { api } from "@/lib/api/client";
import type { User } from "@/lib/api/types";
import { morphBox } from "@/lib/morph";
import type { Preferences } from "@/lib/preferences";
import { usePreferences } from "@/lib/preferences-context";
import { ROLE_LABEL } from "@/lib/session";
import { PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { forgetSession } from "./session-cache";

export function initials(user: Pick<User, "name" | "email">): string {
  const source = user.name.trim() || user.email;
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  // One word ("David"): its first two letters, so every avatar has two (audit 1, TM2).
  const pair = parts.length > 1 ? (parts[0][0] ?? "") + (parts[1][0] ?? "") : (parts[0] ?? "").slice(0, 2);
  return pair.toUpperCase() || "?";
}

interface Choice { value: string; label: string; icon: IconName }
interface SubmenuSpec { id: "theme" | "time"; label: string; icon: IconName; choices: readonly Choice[] }

/** The same two preferences as Settings → This browser, read and written through one context, so
 * a change in either place shows in the other at once. */
const SUBMENUS: readonly SubmenuSpec[] = [
  { id: "theme", label: "Theme", icon: "sun", choices: [
    { value: "light", label: "Light", icon: "sun" }, { value: "dark", label: "Dark", icon: "moon" }, { value: "system", label: "System", icon: "monitor" },
  ] },
  { id: "time", label: "Time zone", icon: "globe", choices: [
    { value: "utc", label: "UTC", icon: "globe" }, { value: "local", label: "Local", icon: "clock" },
  ] },
];

type SubmenuId = SubmenuSpec["id"];
const ITEM = ".sc-account__item";
const OPTION = ".sc-account__option";
const SUB = ".sc-account__sub:not(.is-leaving)";

/** Arrow keys, Home and End move through `items`, wrapping; true when the key was one of them. */
function moveFocus(event: KeyboardEvent, items: HTMLElement[]): boolean {
  const index = items.indexOf(event.target as HTMLElement);
  const last = items.length - 1;
  const moves: Record<string, number> = { ArrowDown: index >= last ? 0 : index + 1, ArrowUp: index <= 0 ? last : index - 1, Home: 0, End: last };
  if (!(event.key in moves)) return false;
  event.preventDefault();
  items[moves[event.key]]?.focus();
  return true;
}

/** Long enough for the mouse to cross the gap between a row and its choices. */
const LEAVE_MS = 150;

interface SubmenuRowProps { spec: SubmenuSpec; open: boolean; value: string; morphFrom: RefObject<DOMRect | null>; onOpen: (focus: boolean) => void; onLeave: () => void; onToggle: () => void; onPick: (value: string) => void }

/** A row that opens its choices beside the menu (inline beneath it on a phone): hover, click, or →.
 * It closes once the mouse has left both the row and its choices. */
function SubmenuRow({ spec, open, value, morphFrom, onOpen, onLeave, onToggle, onPick }: SubmenuRowProps) {
  const subId = useId();
  const subRef = useRef<HTMLDivElement>(null);
  // A mouse has already opened the row by hovering, so its click keeps it open; a tap toggles it.
  const pointer = useRef("");
  const leaving = useRef<number | undefined>(undefined);
  const current = spec.choices.find((c) => c.value === value);
  useEffect(() => () => window.clearTimeout(leaving.current), []);
  return (
    <div role="none" className="sc-account__has-sub"
      onPointerEnter={() => window.clearTimeout(leaving.current)}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") leaving.current = window.setTimeout(onLeave, LEAVE_MS); }}>
      <button type="button" role="menuitem" className="sc-account__link sc-account__item" aria-haspopup="menu" aria-expanded={open}
        aria-controls={open ? subId : undefined}
        onPointerDown={(e) => { pointer.current = e.pointerType; }}
        onClick={() => (pointer.current === "mouse" ? onOpen(false) : onToggle())}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") onOpen(false); }}
        onKeyDown={(e) => { if (["ArrowRight", "Enter", " "].includes(e.key)) { e.preventDefault(); onOpen(true); } }}>
        <Icon name={spec.id === "theme" ? (current?.icon ?? spec.icon) : spec.icon} /> {spec.label}
        <span className="sc-menu__meta">{current?.label}</span>
        <Icon name="chevron-right" />
      </button>
      {open && (
        <FadeAway of={subRef} replaced={morphFrom}><div ref={subRef} id={subId} role="menu" aria-label={spec.label} className="sc-menu sc-account__sub">
          {spec.choices.map((choice) => (
            <button key={choice.value} type="button" role="menuitemradio" aria-checked={choice.value === value}
              className="sc-account__link sc-account__option" onClick={() => onPick(choice.value)}>
              <Icon name={choice.icon} /> {choice.label}
              <span className="sc-account__check">{choice.value === value && <Icon name="check" />}</span>
            </button>
          ))}
        </div></FadeAway>
      )}
    </div>
  );
}

/** The account in the top bar: who is signed in, the account's settings, this browser's theme and
 * time zone as submenus, and sign out. A menu: arrows move, → opens a submenu, ← or Escape closes
 * it, Escape again (or a click outside) closes the menu. A sheet from the bottom on a phone. */
export function AccountMenu({ user }: { user: User }) {
  const router = useRouter();
  const { preferences, update } = usePreferences();
  const phone = useMediaQuery(PHONE_QUERY);
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<SubmenuId | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusSub = useRef(false);
  /** Where the open submenu was, while the other one takes its place. */
  const morphFrom = useRef<DOMRect | null>(null);
  const panelId = useId();

  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>(ITEM)?.focus();
  }, [open]);

  useLayoutEffect(() => {
    const from = morphFrom.current;
    morphFrom.current = null;
    const box = panelRef.current?.querySelector<HTMLElement>(SUB);
    if (from && box) morphBox(box, from, [...box.querySelectorAll<HTMLElement>(OPTION)]);
  }, [sub]);

  useEffect(() => {
    if (!sub || !focusSub.current) return;
    focusSub.current = false;
    const options = [...(panelRef.current?.querySelectorAll<HTMLElement>(OPTION) ?? [])];
    (options.find((o) => o.getAttribute("aria-checked") === "true") ?? options[0])?.focus();
  }, [sub]);

  useEffect(() => {
    if (!open) return undefined;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (phone) return; // The sheet closes itself, on the click.
      if (!panelRef.current?.contains(target) && !triggerRef.current?.contains(target)) close(false);
    }
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (sub) closeSub();
      else close(true);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  });

  function close(returnFocus: boolean) {
    setOpen(false);
    setSub(null);
    if (returnFocus) triggerRef.current?.focus();
  }

  function closeSub() {
    const row = panelRef.current?.querySelector<HTMLElement>(`${ITEM}[aria-expanded="true"]`);
    setSub(null);
    row?.focus();
  }

  function openSub(id: SubmenuId, focus: boolean) {
    focusSub.current = focus;
    // On a phone they open inside the list, each under its own row, so there is nothing to glide.
    if (sub && sub !== id && !phone) morphFrom.current = panelRef.current?.querySelector(SUB)?.getBoundingClientRect() ?? null;
    setSub(id);
  }

  /** The mouse left a submenu: close it, unless another has opened since. Focus inside goes back to its row. */
  function leaveSub(id: SubmenuId) {
    const active = document.activeElement;
    if (active?.matches(OPTION)) active.closest(".sc-account__has-sub")?.querySelector<HTMLElement>(ITEM)?.focus();
    setSub((now) => (now === id ? null : now));
  }

  function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    const inSub = target.matches(OPTION);
    const scope = inSub ? target.closest(".sc-account__sub") : panelRef.current;
    if (moveFocus(event, [...(scope?.querySelectorAll<HTMLElement>(inSub ? OPTION : ITEM) ?? [])])) return;
    if (inSub && event.key === "ArrowLeft") {
      event.preventDefault();
      closeSub();
    } else if (event.key === "Tab") {
      close(false);
    }
  }

  async function signOut() {
    // Leaving even if the request fails: a stale cookie is re-checked at sign-in.
    await api.signOut().catch(() => undefined);
    forgetSession();
    router.replace("/login/");
  }

  const panel = (
    <div ref={panelRef} className={phone ? "sc-menu sc-menu--sheet" : "sc-account__panel"}>
      <div className="sc-account__who">
        <span className="sc-account__email">{user.email}</span>
        <span className="sc-tag sc-account__role">{ROLE_LABEL[user.role]}</span>
      </div>
      <div id={panelId} role="menu" aria-label="Account" className="sc-account__menu" onKeyDown={onMenuKeyDown}>
        <Link role="menuitem" className="sc-account__link sc-account__item" href="/settings/?tab=account" onClick={() => close(false)}>
          <Icon name="settings" /> Account settings
        </Link>
        <Link role="menuitem" className="sc-account__link sc-account__item" href="/settings/?tab=browser" onClick={() => close(false)}>
          <Icon name="layout" /> Browser settings
        </Link>
        <div role="separator" className="sc-menu__sep" />
        {SUBMENUS.map((spec) => (
          <SubmenuRow key={spec.id} spec={spec} open={sub === spec.id} value={preferences[spec.id]} morphFrom={morphFrom}
            onOpen={(focus) => openSub(spec.id, focus)} onLeave={() => leaveSub(spec.id)} onToggle={() => (sub === spec.id ? setSub(null) : openSub(spec.id, false))}
            onPick={(value) => update({ [spec.id]: value } as Partial<Preferences>)} />
        ))}
        <div role="separator" className="sc-menu__sep" />
        <button type="button" role="menuitem" className="sc-account__link sc-account__item" onClick={() => void signOut()}>
          <Icon name="logout" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <span className="sc-account">
      <button ref={triggerRef} type="button" className="sc-top__account" aria-haspopup="menu" aria-expanded={open}
        aria-controls={open ? panelId : undefined} aria-label={`Account: ${user.name || user.email}`}
        onClick={() => (open ? close(false) : setOpen(true))}>
        <span className="sc-avatar" aria-hidden="true">{initials(user)}</span>
        <span className="sc-top__account-name">{user.name || user.email}</span>
        <Icon name="chevron-down" size={16} />
      </button>
      {open && (phone ? <MenuSheet onClose={() => close(true)}>{panel}</MenuSheet> : <FadeAway of={panelRef}>{panel}</FadeAway>)}
    </span>
  );
}

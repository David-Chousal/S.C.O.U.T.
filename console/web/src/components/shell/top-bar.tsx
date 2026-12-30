"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { User } from "@/lib/api/types";
import { usePreferences } from "@/lib/preferences-context";
import { Icon } from "@/components/ui/icon";
import { GUEST_LOCK } from "@/lib/session";
import { AccountMenu } from "./account-menu";
import { useTopBarAway } from "@/lib/top-bar-away";

function isTypingTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
}

interface TopBarProps {
  user?: User;
  /** Fred's panel (ADR-0013), which the shell docks on the right. */
  fredOpen?: boolean;
  onToggleFred?: () => void;
  /** The menu is an icon rail, too narrow for the account: it moves to the right end. */
  railMenu?: boolean;
}

/** The bar across the top of every page: the S.C.O.U.T. mark and the signed-in account over the
 * menu. Fred opens from the menu's Produce group (or More on phones); with shortcuts on, A opens
 * it too. Page titles live on the pages themselves. */
export function TopBar({ user, fredOpen = false, onToggleFred, railMenu = false }: TopBarProps) {
  const { preferences } = usePreferences();

  const away = useTopBarAway();
  useEffect(() => {
    if (!user || !onToggleFred || !preferences.shortcuts) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
      if (event.key.toLowerCase() === "a" && !fredOpen) {
        event.preventDefault();
        onToggleFred?.();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [user, preferences.shortcuts, fredOpen, onToggleFred]);

  return (
    <header className={`sc-top${away ? " sc-top--away" : ""}`}>
      <div className="sc-top__brand">
        <Link href="/dashboard/" className="sc-logo" aria-label="S.C.O.U.T. Console, go to the Dashboard" title="S.C.O.U.T. Console">
          <span className="sc-logo__mark" aria-hidden="true" />
        </Link>
        {user && !railMenu && <AccountMenu user={user} />}
      </div>
      <div className="sc-top__end">
        {/* One view-only cue on every page, phones included (audit 1, exec #7; audit 2, P2-46). */}
        {user?.role === "guest" && (
          <span className="sc-pill" title={GUEST_LOCK} tabIndex={0} aria-describedby="sc-guest-note">
            Guest · view only <Icon name="info" />
            <span id="sc-guest-note" className="sc-visually-hidden">{GUEST_LOCK}</span>
          </span>
        )}
        {/* Fred is back at the top right (2026-12-08), always with its label. */}
        {user && onToggleFred && (
          <button type="button" className="sc-top__fred" aria-pressed={fredOpen}
            aria-controls="sc-fred-dock" title="Fred, the console's assistant" onClick={onToggleFred}>
            <Icon name="chat" size={16} />
            Ask Fred
          </button>
        )}
        {/* Always mounted, so folding the menu can animate it in both directions. */}
        {user && (
          <div className={`sc-top__account-slot${railMenu ? " sc-top__account-slot--open" : ""}`} aria-hidden={!railMenu} inert={!railMenu}>
            <AccountMenu user={user} />
          </div>
        )}
      </div>
    </header>
  );
}

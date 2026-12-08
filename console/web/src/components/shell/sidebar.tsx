"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ActionMenu, type ActionMenuItem } from "@/components/overlays/action-menu";
import { Icon } from "@/components/ui/icon";
import { SIDE } from "@/lib/shell-layout";
import { HELP_ITEM, NAV_GROUPS, NAV_ITEMS, isCurrent } from "./nav";
import { ResizeHandle } from "./resize-handle";
import { ShortcutSheet } from "./shortcut-sheet";
import { useGoShortcuts } from "./use-go-shortcuts";

interface SidebarProps {
  /** "G then key" shortcuts and their hints; off unless turned on in Settings → This browser. */
  shortcuts?: boolean;
  /** Icons only: the labels are kept for screen readers and shown on hover. */
  collapsed?: boolean;
  /** Width now, and what to call when the person drags or keys the edge. Omit to fix the width. */
  width?: number;
  onResize?: (px: number) => void;
  onDragging?: (dragging: boolean) => void;
  onToggle?: () => void;
  /** Fred, the console's assistant (ADR-0013), opens from the Produce group. */
  fredOpen?: boolean;
  onToggleFred?: () => void;
}

/** The menu down the left in three labelled groups, with Help at its foot (audit 1, N1), and on
 * phones the bottom bar: Dashboard, Fleet, Readings, Activity and More (R4). Under 1024 px the
 * menu starts as an icon rail (R3). */
export function Sidebar({ shortcuts = false, collapsed = false, width = SIDE.max, onResize, onDragging, onToggle, fredOpen = false, onToggleFred }: SidebarProps) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const [sheetOpen, setSheetOpen] = useState(false);
  useGoShortcuts(router.push, shortcuts, () => setSheetOpen(true));
  const label = (text: string) => <span className={collapsed ? "sc-visually-hidden" : "sc-nav__label"}>{text}</span>;
  const keycap = (key: string) => shortcuts && !collapsed && <kbd aria-hidden="true">G {key === "," ? "," : key.toUpperCase()}</kbd>;

  const more: ActionMenuItem[] = [
    ...NAV_ITEMS.filter((item) => !item.bar).map((item) => ({ label: item.label, icon: item.icon, href: item.href })),
    ...(onToggleFred ? [{ label: fredOpen ? "Close Fred" : "Ask Fred", icon: "chat" as const, onSelect: onToggleFred }] : []),
    { label: HELP_ITEM.label, icon: HELP_ITEM.icon, href: HELP_ITEM.href },
  ];

  return (
    <>
      <nav className={`sc-side${collapsed ? " sc-side--rail" : ""}`} aria-label="Main">
        <div className="sc-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.id} className="sc-nav__group" role="group" aria-label={group.label}>
              <span className={collapsed ? "sc-visually-hidden" : "sc-nav__heading"} aria-hidden="true">{group.label}</span>
              {NAV_ITEMS.filter((item) => item.group === group.id).map((item) => (
                <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
                  title={collapsed ? item.label : undefined}>
                  <Icon name={item.icon} size={20} />
                  {label(item.label)}
                  {keycap(item.key)}
                </Link>
              ))}
              {group.id === "produce" && onToggleFred && (
                <button type="button" className="sc-nav__fred" aria-pressed={fredOpen} aria-controls="sc-fred-dock"
                  title={collapsed ? "Fred, the console's assistant" : undefined} onClick={onToggleFred}>
                  <Icon name="chat" size={20} />
                  {label("Fred")}
                </button>
              )}
            </div>
          ))}
          {/* Help is its own section under Manage, so the rail's foot holds only the collapse key
              and the two icons never crowd each other. */}
          <div className="sc-nav__group" role="group" aria-label="Support">
            <span className={collapsed ? "sc-visually-hidden" : "sc-nav__heading"} aria-hidden="true">Support</span>
            <Link href={HELP_ITEM.href} aria-current={isCurrent(pathname, HELP_ITEM.href) ? "page" : undefined}
              title={collapsed ? HELP_ITEM.label : undefined}>
              <Icon name={HELP_ITEM.icon} size={20} />
              {label(HELP_ITEM.label)}
            </Link>
          </div>
        </div>
        <div className="sc-nav__foot">
          {onToggle && (
            <button type="button" className="sc-side__toggle" onClick={onToggle} aria-expanded={!collapsed}
              aria-label={collapsed ? "Expand menu" : "Collapse menu"} title={collapsed ? "Expand menu" : "Collapse menu"}>
              <Icon name="sidebar" size={20} />
            </button>
          )}
        </div>
        {onResize && (
          <ResizeHandle label="Menu width" value={collapsed ? SIDE.rail : width} min={SIDE.rail} max={SIDE.max} grows="right"
            onResize={onResize} onDragging={onDragging} className="sc-resize--side" focusable={false} />
        )}
      </nav>
      <nav className="sc-bottomnav" aria-label="Main, compact">
        {NAV_ITEMS.filter((item) => item.bar).map((item) => (
          <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined}>
            <Icon name={item.icon} size={20} />
            {item.label}
          </Link>
        ))}
        <ActionMenu label="More pages" icon="more" trigger="bar" items={more} />
      </nav>
      {shortcuts && <ShortcutSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />}
    </>
  );
}

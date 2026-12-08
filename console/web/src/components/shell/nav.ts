import type { IconName } from "@/components/ui/icon-paths";

export type NavGroupId = "monitor" | "produce" | "manage";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Second key of the "G then key" shortcut: mnemonic where it can be (audit 2, P2-36). */
  key: string;
  group: NavGroupId;
  /** In the phone bottom bar, which holds four destinations and More (decided 2026-12-03). */
  bar?: boolean;
}

/** The menu in three labelled groups (audit 1, N1; decided 2026-12-03). */
export const NAV_GROUPS: readonly { id: NavGroupId; label: string }[] = [
  { id: "monitor", label: "Monitor" },
  { id: "produce", label: "Produce" },
  { id: "manage", label: "Manage" },
];

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/dashboard/", label: "Dashboard", icon: "layout", key: "d", group: "monitor", bar: true },
  { href: "/fleet/", label: "Fleet", icon: "buoy", key: "f", group: "monitor", bar: true },
  { href: "/stations/", label: "Stations", icon: "connections", key: "s", group: "monitor" },
  { href: "/readings/", label: "Readings", icon: "table", key: "r", group: "monitor", bar: true },
  { href: "/activity/", label: "Activity", icon: "history", key: "a", group: "monitor", bar: true },
  { href: "/reports/", label: "Reports", icon: "document", key: "e", group: "produce" },
  { href: "/team/", label: "Team", icon: "team", key: "t", group: "manage" },
  { href: "/settings/", label: "Settings", icon: "settings", key: ",", group: "manage" },
  { href: "/developer/", label: "Developer", icon: "code", key: "v", group: "manage" },
];

/** Pinned to the foot of the menu, beside the collapse key. */
export const HELP_ITEM = { href: "/help/", label: "Help", icon: "info" as IconName, key: "h" };

/** Paths end in "/" in the static export; compare without it so "/fleet" and "/fleet/" match. */
export function isCurrent(pathname: string, href: string): boolean {
  const trim = (path: string) => path.replace(/\/+$/, "");
  const here = trim(pathname);
  const target = trim(href);
  return here === target || here.startsWith(`${target}/`);
}

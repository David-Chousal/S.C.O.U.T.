"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { TabStrip } from "@/components/ui/tab-strip";
import { AccountPanel } from "@/components/account/account-panel";
import { BrowserSettingsPanel } from "./browser-settings";
import { NotificationsPanel } from "./notifications-panel";

const TABS = [
  { id: "account", label: "Account" },
  { id: "notifications", label: "Notifications" },
  { id: "browser", label: "This browser" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function tabOf(wanted: string | null): TabId {
  return TABS.find((tab) => tab.id === wanted)?.id ?? "account";
}

/** The Settings page: your account (how you sign in, signing out), your email alerts
 * (Notifications) and page settings for this browser. Buoy settings live on each buoy's page
 * (decided 2026-12-03); old ?buoy= and ?tab=buoys links are sent there. The address's "?tab=" picks the tab, and keeps picking it: a link
 * such as the account menu's "Account settings" switches tabs even when Settings is already open.
 * Tabs follow the WAI-ARIA pattern: arrow keys move between them, Home and End jump to the ends. */
export function SettingsBoard() {
  const params = useSearchParams();
  const router = useRouter();
  const tabParam = params?.get("tab") ?? null;
  const oldBuoy = params?.get("buoy") ?? null;
  useEffect(() => {
    if (oldBuoy) router.replace(`/fleet/?buoy=${oldBuoy}&tab=settings`);
    else if (tabParam === "buoys") router.replace("/fleet/");
  }, [oldBuoy, tabParam, router]);
  const [active, setActiveState] = useState<TabId>(() => tabOf(tabParam));
  // Follow the address when it changes from outside this page (adjusting state during render,
  // React's pattern for state that tracks a prop).
  const [seenParam, setSeenParam] = useState(tabParam);
  if (tabParam !== seenParam) {
    setSeenParam(tabParam);
    setActiveState(tabOf(tabParam));
  }
  // A click is a step Back can undo; arrowing past tabs is not, so it leaves no trail.
  function setActive(id: TabId, how: "pushState" | "replaceState" = "pushState") {
    if (id === active) return;
    setActiveState(id);
    const url = new URL(window.location.href);
    if (id === "account") url.searchParams.delete("tab");
    else url.searchParams.set("tab", id);
    window.history[how](null, "", url);
  }
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = TABS.findIndex((tab) => tab.id === active);
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: TABS.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const tab = TABS[(next + TABS.length) % TABS.length];
    setActive(tab.id, "replaceState");
    buttons.current[tab.id]?.focus();
  }

  return (
    <>
      <TabStrip label="Settings" className="sc-settings-tabs" onKeyDown={onKeyDown}>
        {TABS.map((tab) => (
          <button key={tab.id} ref={(el) => { buttons.current[tab.id] = el; }} id={`tab-${tab.id}`} className="sc-tab"
            type="button" role="tab" aria-selected={active === tab.id} aria-controls={`panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1} onClick={() => setActive(tab.id)}>
            {tab.label}
          </button>
        ))}
      </TabStrip>
      {TABS.map((tab) => (
        <div key={tab.id} id={`panel-${tab.id}`} role="tabpanel" aria-labelledby={`tab-${tab.id}`} hidden={active !== tab.id}
          className="sc-tabpanel sc-settings-panel">
          {tab.id === "account" ? (active === "account" && <AccountPanel />)
              : tab.id === "notifications" ? (active === "notifications" && <NotificationsPanel />) : <BrowserSettingsPanel />}
        </div>
      ))}
    </>
  );
}

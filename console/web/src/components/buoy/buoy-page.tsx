"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { TabStrip } from "@/components/ui/tab-strip";
import { ActivityFeed } from "@/components/activity/activity-feed";
import { StatusDot } from "@/components/dashboard/status-dot";
import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { LogTab } from "@/components/field-log/log-tab";
import { FirmwareTab } from "@/components/firmware/firmware-tab";
import { RemoteSettings } from "@/components/settings/remote-settings";
import { api } from "@/lib/api/client";
import type { BuoySettings } from "@/lib/api/types";
import { buoyHealth, runningSettings, slotsInUse } from "@/lib/buoy-status";
import { agoWords, lastHeard } from "@/lib/format";
import { usePageHead } from "@/lib/page-head";
import { useProseTime } from "@/lib/preferences-context";
import { can, useSession } from "@/lib/session";
import { useApi } from "@/lib/use-api";
import { HeatTab } from "./heat-tab";
import { OverviewTab } from "./overview-tab";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "settings", label: "Settings" },
  { id: "heat", label: "Heat stress" },
  { id: "log", label: "Log" },
  { id: "firmware", label: "Firmware" },
  { id: "activity", label: "Activity" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function tabFromUrl(): TabId {
  const wanted = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("tab");
  return TABS.find((tab) => tab.id === wanted)?.id ?? "overview";
}

/** One buoy's page (audit 1, N3 and section 6.2; decided 2026-12-03): its status, then tabs for
 * its overview, its settings (moved here from Settings), its heat stress, its field log, its firmware and its activity. The
 * tab is kept in the address (?buoy=1&tab=settings), so every view can be linked. */
export function BuoyPage({ buoyId }: { buoyId: number }) {
  const { user } = useSession();
  const proseTime = useProseTime();
  const { data, error, reload } = useApi<BuoySettings>(api.settings);
  const [tab, setTab] = useState<TabId>(tabFromUrl);
  const [now] = useState(() => Date.now());
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const buoy = data?.buoys.find((b) => b.buoy_id === buoyId);

  usePageHead(buoy?.label, "Fleet", "/fleet/");
  useEffect(() => {
    if (buoy) document.title = `${buoy.label} · Fleet · S.C.O.U.T. Console`;
  }, [buoy]);

  if (!data) return error ? <LoadFailure error={error} onRetry={reload} /> : <DelayedSkeleton rows={5} label="Loading the buoy" />;
  if (!buoy) return <p className="sc-help">There is no buoy {buoyId}. <Link className="sc-link" href="/fleet/">Back to the fleet</Link></p>;
  const canEdit = can(user.role, "settings.write");
  const settings = runningSettings(buoy, data.firmware.remote);
  const health = buoy.disconnected_at ? { state: "off" as const, word: "Disconnected" }
    : buoyHealth(lastHeard(buoy), slotsInUse(data.firmware.slotsSod, settings.tx_count ?? 3, settings.slot_phase_h ?? 0), now);
  const heard = lastHeard(buoy);

  function choose(id: TabId) {
    setTab(id);
    const url = new URL(window.location.href);
    if (id === "overview") url.searchParams.delete("tab");
    else url.searchParams.set("tab", id);
    window.history.replaceState(null, "", url);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = TABS.findIndex((t) => t.id === tab);
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: TABS.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = TABS[(next + TABS.length) % TABS.length];
    choose(target.id);
    buttons.current[target.id]?.focus();
  }

  return (
    <>
      {/* The name itself is the page's title, set through usePageHead. */}
      <div className="sc-buoy__head">
        <StatusDot state={health.state} word={health.word} />
        <span className="sc-help">{heard ? `Last heard ${agoWords(heard, now)}, ${proseTime(heard)}` : "Never heard"}{buoy.clock_lost ? " (its clock lost power, so this is when the packet arrived)" : ""}</span>
        <span className="sc-help">Buoy ID {buoy.buoy_id}</span>
      </div>
      <TabStrip label={buoy.label} onKeyDown={onKeyDown}>
        {TABS.map((t) => (
          <button key={t.id} ref={(el) => { buttons.current[t.id] = el; }} id={`buoy-tab-${t.id}`} className="sc-tab" type="button"
            role="tab" aria-selected={tab === t.id} aria-controls={`buoy-panel-${t.id}`} tabIndex={tab === t.id ? 0 : -1} onClick={() => choose(t.id)}>
            {t.label}
          </button>
        ))}
      </TabStrip>
      <div id={`buoy-panel-${tab}`} role="tabpanel" aria-labelledby={`buoy-tab-${tab}`} className={tab === "settings" || tab === "heat" ? "sc-tabpanel sc-settings-panel" : "sc-tabpanel"}>
        {tab === "overview" && <OverviewTab buoy={buoy} data={data} now={now} />}
        {tab === "settings" && (
          <RemoteSettings key={`${buoy.buoy_id}-${buoy.settings_digest_wanted}`} buoy={buoy} remote={data.firmware.remote}
            slotsSod={data.firmware.slotsSod} estimates={data.estimates} canEdit={canEdit} onSaved={reload} />
        )}
        {tab === "heat" && <HeatTab key={`${buoy.buoy_id}-heat-${buoy.mmm_set_at ?? 0}`} buoy={buoy} canEdit={canEdit} onSaved={reload} />}
        {tab === "log" && <LogTab buoy={buoy} />}
        {tab === "firmware" && <FirmwareTab buoy={buoy} />}
        {tab === "activity" && <ActivityFeed buoy={{ id: buoy.buoy_id, label: buoy.label }} />}
      </div>
    </>
  );
}

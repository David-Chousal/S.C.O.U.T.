"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { TabStrip } from "@/components/ui/tab-strip";
import { ActivityFeed } from "@/components/activity/activity-feed";
import { StatusDot } from "@/components/dashboard/status-dot";
import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { LogTab } from "@/components/field-log/log-tab";
import { FirmwareTab } from "@/components/firmware/firmware-tab";
import { HeatStressSettings } from "@/components/settings/heat-stress-settings";
import { RemoteSettings } from "@/components/settings/remote-settings";
import { api } from "@/lib/api/client";
import type { Buoy, BuoySettings } from "@/lib/api/types";
import { buoyHealth, nextTransmit, runningSettings, slotsInUse, utcClock } from "@/lib/buoy-status";
import { agoWords, lastHeard, proseTime } from "@/lib/format";
import { transmitsLabel } from "@/components/fleet/fleet-list";
import { can, useSession } from "@/lib/session";
import { useApi } from "@/lib/use-api";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "settings", label: "Settings" },
  { id: "heat", label: "Heat stress" },
  { id: "log", label: "Log" },
  { id: "firmware", label: "Firmware" },
  { id: "activity", label: "Activity" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const SETTINGS_WORD: Record<string, string> = { default: "Default", confirmed: "In sync", pending: "Pending", rejected: "Rejected" };

function tabFromUrl(): TabId {
  const wanted = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("tab");
  return TABS.find((tab) => tab.id === wanted)?.id ?? "overview";
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return <div className="sc-buoy__fact"><dt className="sc-tag">{label}</dt><dd>{children}</dd></div>;
}

function Overview({ buoy, data, now }: { buoy: Buoy; data: BuoySettings; now: number }) {
  const settings = runningSettings(buoy, data.firmware.remote);
  const slots = slotsInUse(data.firmware.slotsSod, settings.tx_count ?? 3, settings.slot_phase_h ?? 0);
  const heard = lastHeard(buoy);
  const health = buoyHealth(heard, slots, now);
  const next = nextTransmit(slots, now);
  return (
    <dl className="sc-buoy__facts">
      <Fact label="Last heard">{heard ? `${agoWords(heard, now)} · ${proseTime(heard)}` : "Never heard"}</Fact>
      <Fact label="Next packet">{next === null ? "Not scheduled" : health.state === "ok" ? utcClock(next) : `Expected ${utcClock(next)} (unconfirmed)`}</Fact>
      <Fact label="Schedule">{transmitsLabel(buoy).main} <span className="sc-help">({transmitsLabel(buoy).sub})</span></Fact>
      <Fact label="Buoy ID">{buoy.buoy_id}{buoy.clock_lost ? <span className="sc-help"> · its clock lost power; times are when packets arrived</span> : null}</Fact>
      <Fact label="Settings"><span className={`sc-badge sc-badge--${buoy.settings_state}`}>{SETTINGS_WORD[buoy.settings_state] ?? buoy.settings_state}</span></Fact>
      <Fact label="Site MMM">{buoy.mmm_c === null || buoy.mmm_c === undefined ? "Not set" : `${buoy.mmm_c.toFixed(2)} °C`}</Fact>
      <Fact label="Readings"><Link className="sc-link sc-link--go" href={`/readings/?buoy=${buoy.buoy_id}`}>Open its readings <span className="sc-link__arrow" aria-hidden="true">→</span></Link></Fact>
    </dl>
  );
}

/** One buoy's page (audit 1, N3 and section 6.2; decided 2026-12-03): its status, then tabs for
 * its overview, its settings (moved here from Settings), its heat stress, its field log, its firmware and its activity. The
 * tab is kept in the address (?buoy=1&tab=settings), so every view can be linked. */
export function BuoyPage({ buoyId }: { buoyId: number }) {
  const { user } = useSession();
  const { data, error, reload } = useApi<BuoySettings>(api.settings);
  const [tab, setTab] = useState<TabId>(tabFromUrl);
  const [now] = useState(() => Date.now());
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const buoy = data?.buoys.find((b) => b.buoy_id === buoyId);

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
      <nav className="sc-crumbs" aria-label="Breadcrumb"><Link className="sc-link" href="/fleet/">Fleet</Link> › {buoy.label}</nav>
      <header className="sc-buoy__head">
        <h2 className="sc-buoy__name">{buoy.label}</h2>
        <StatusDot state={health.state} word={health.word} />
        <span className="sc-help">{heard ? `last heard ${agoWords(heard, now)}` : "never heard"} · ID {buoy.buoy_id}</span>
      </header>
      <TabStrip label={buoy.label} onKeyDown={onKeyDown}>
        {TABS.map((t) => (
          <button key={t.id} ref={(el) => { buttons.current[t.id] = el; }} id={`buoy-tab-${t.id}`} className="sc-tab" type="button"
            role="tab" aria-selected={tab === t.id} aria-controls={`buoy-panel-${t.id}`} tabIndex={tab === t.id ? 0 : -1} onClick={() => choose(t.id)}>
            {t.label}
          </button>
        ))}
      </TabStrip>
      <div id={`buoy-panel-${tab}`} role="tabpanel" aria-labelledby={`buoy-tab-${tab}`} className="sc-tabpanel">
        {tab === "overview" && <Overview buoy={buoy} data={data} now={now} />}
        {tab === "settings" && (
          <RemoteSettings key={`${buoy.buoy_id}-${buoy.settings_digest_wanted}`} buoy={buoy} remote={data.firmware.remote}
            slotsSod={data.firmware.slotsSod} estimates={data.estimates} canEdit={canEdit} onSaved={reload} />
        )}
        {tab === "heat" && <HeatStressSettings key={`${buoy.buoy_id}-heat-${buoy.mmm_set_at ?? 0}`} buoy={buoy} canEdit={canEdit} onSaved={reload} />}
        {tab === "log" && <LogTab buoy={buoy} />}
        {tab === "firmware" && <FirmwareTab buoy={buoy} />}
        {tab === "activity" && <ActivityFeed buoy={{ id: buoy.buoy_id, label: buoy.label }} />}
      </div>
    </>
  );
}

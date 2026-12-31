"use client";

import { useState } from "react";
import { Banner } from "@/components/feedback/banner";
import { ConfirmKey } from "@/components/ui/confirm-key";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { forgetBrowserSettings } from "@/lib/browser-reset";
import type { DensityChoice, StartPage, TimeChoice } from "@/lib/preferences";
import { usePreferences, useStamp } from "@/lib/preferences-context";
import { SettingsRow, SettingsSection, SettingsSwitch } from "./settings-card";
import { ThemePicker } from "./theme-picker";

const TIMES: readonly { value: TimeChoice; label: string }[] = [
  { value: "utc", label: "UTC" },
  { value: "local", label: "Local" },
];

const DENSITIES: readonly { value: DensityChoice; label: string }[] = [
  { value: "comfortable", label: "Default" },
  { value: "compact", label: "Compact" },
];

const START_PAGES: readonly { value: StartPage; label: string }[] = [
  { value: "dashboard", label: "Dashboard" },
  { value: "fleet", label: "Fleet" },
  { value: "readings", label: "Readings" },
  { value: "activity", label: "Activity" },
];

const SAMPLE_KEYS: readonly { keys: readonly string[]; does: string }[] = [
  { keys: ["G", "D"], does: "Dashboard" },
  { keys: ["G", "F"], does: "Fleet" },
  { keys: ["G", ","], does: "Settings" },
  { keys: ["?"], does: "Every shortcut" },
];

const reloadPage = () => window.location.reload();

/** Settings → This browser: how the console looks and reads here. Saved in this browser only.
 * Theme and time zone carry the same names as in the account menu, which shares them. */
export function BrowserSettingsPanel({ reload = reloadPage }: { reload?: () => void }) {
  const { preferences, update, stored } = usePreferences();
  const stamp = useStamp();
  // Today's 16:10 UTC slot, not a fixed old date (audit 2, P2-60).
  const [sample] = useState(() => { const d = new Date(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 16, 10); });

  return (
    <>
      {!stored && <Banner tone="caution">This browser is blocking storage, so these apply until you close the page.</Banner>}
      <SettingsSection title="Appearance" about="How the console looks in this browser. Changes save as you make them.">
        <SettingsRow title="Theme" help="System follows your device's light or dark mode.">
          <ThemePicker value={preferences.theme} onChange={(theme) => update({ theme })} />
        </SettingsRow>
        <SettingsRow title="Table rows" help="Compact fits more rows on the screen.">
          <Segmented size="sm" label="Table rows" options={DENSITIES} value={preferences.density} onChange={(density) => update({ density })} />
        </SettingsRow>
        <SettingsSwitch title="Reduce motion" help="Turns off animations here, even if your device allows them." checked={preferences.motion === "reduced"}
          onChange={(on) => update({ motion: on ? "reduced" : "system" })} />
      </SettingsSection>
      <SettingsSection title="Data and time" about="How readings load and how their times are written.">
        <SettingsRow title="Time zone" help={<>Buoys keep UTC. Today&rsquo;s 16:10 UTC slot shows as {stamp(sample)}.</>}>
          <Segmented size="sm" label="Time zone" options={TIMES} value={preferences.time} onChange={(time) => update({ time })} />
        </SettingsRow>
        <SettingsSwitch title="Refresh automatically" help="Fleet and Stations check for new packets every 30 seconds while open." checked={preferences.refresh}
          onChange={(refresh) => update({ refresh })} />
      </SettingsSection>
      <SettingsSection title="Navigation" about="Where you land, and moving around without the mouse.">
        <SettingsRow title="Start page" help="Opens when you sign in or go to the console's address.">
          <Select aria-label="Start page" options={START_PAGES} value={preferences.start} onChange={(start) => update({ start })} />
        </SettingsRow>
        <SettingsSwitch title="Keyboard shortcuts" help="Press G, then a letter, to jump to a page." checked={preferences.shortcuts}
          onChange={(shortcuts) => update({ shortcuts })} />
        <ul className="sc-setkeys" aria-label="Some shortcuts">
          {SAMPLE_KEYS.map(({ keys, does }) => (
            <li key={does}><span>{keys.map((key) => <kbd key={key}>{key}</kbd>)}</span>{does}</li>
          ))}
        </ul>
      </SettingsSection>
      <SettingsSection title="Reset" about="Start again with how the console looks here.">
        <SettingsRow title="Default settings" help="Puts back everything on this tab, plus the menu width and dashboard layout.">
          <ConfirmKey size="sm" label="Reset to defaults" title="Reset this browser's settings?" confirmLabel="Reset"
            onConfirm={() => { forgetBrowserSettings(); reload(); }}>
            Everything on this tab, the menu width, and the dashboard tile order, tile sizes and time range go back to the defaults, and the
            page reloads. Your account, alerts, saved dashboards and report drafts stay as they are.
          </ConfirmKey>
        </SettingsRow>
      </SettingsSection>
    </>
  );
}

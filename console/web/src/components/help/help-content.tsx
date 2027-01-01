import type { ReactNode } from "react";
import type { IconName } from "@/components/ui/icon-paths";
import { CopyCommand } from "./copy-command";

export interface HelpTask {
  id: string;
  icon: IconName;
  title: string;
  summary: string;
  who: string;
}

export interface HelpStep {
  title: string;
  body: ReactNode;
  command?: string;
}

export interface HelpProblem {
  symptom: string;
  fix: ReactNode;
}

/** The four jobs people open Help for, in the order they usually meet them. */
export const TASKS: readonly HelpTask[] = [
  { id: "shore", icon: "connections", title: "Connect a shore station", summary: "Get readings flowing from the pier to the console.", who: "Needs admin" },
  { id: "buoy", icon: "plus", title: "Add a buoy", summary: "Bring a new buoy online and give it a name.", who: "Needs member" },
  { id: "settings", icon: "settings", title: "Change how a buoy behaves", summary: "Change its schedule, interval or alerts by radio.", who: "Needs member" },
  { id: "log", icon: "history", title: "Log work on a buoy", summary: "Record a visit, a cleaning or a part you swapped.", who: "Needs member" },
  { id: "trouble", icon: "warning", title: "Fix something that looks wrong", summary: "Late or silent buoys, rejected pushes, gaps in a chart.", who: "Anyone" },
];

export const SHORE_STEPS: readonly HelpStep[] = [
  {
    title: "Add the station",
    body: (
      <>On <b>Stations</b>, press <b>Add station</b>, give it a name such as &ldquo;Kona pier&rdquo;, and copy the <code>scd_…</code> token.
        You only see it once. If you lose it, make a new one.</>
    ),
  },
  {
    title: "Give the shore station its WiFi and token",
    body: (
      <>Power the station on. With no WiFi saved it opens its own network, <code>SCOUT-Setup-</code> and four characters. Join it from
        a phone&rsquo;s WiFi settings, pick the network on the page that opens (a phone&rsquo;s hotspot works, on 2.4 GHz), and paste the
        token. To move it to another network later, use <b>Change WiFi</b> in its ⋯ menu on <b>Stations</b>, or hold its BOOT button
        for 3 seconds.</>
    ),
  },
  {
    title: "Watch it connect",
    body: <>Leave Stations open after making the token. A live check under it turns green the moment the station joins WiFi and
      checks in, usually within seconds of power-on. From now on it sends readings by itself.
      If two stations hear the same buoy, only one answers it: the one that hears it most, unless you pin it to a station with{" "}
      <b>Assign buoys</b> in that station&rsquo;s ⋯ menu.</>,
  },
];

export const USB_FALLBACK_COMMAND =
  "cd shore && SCOUT_CONSOLE_URL=https://console.scoutscu.com SCOUT_CONSOLE_TOKEN=scd_… python scripts/sync_console.py --data data-live --serial /dev/serial/by-id/…";

export const BUOY_STEPS: readonly HelpStep[] = [
  {
    title: "Flash the firmware",
    body: (
      // Four short steps instead of one block of text (2026-12-08); the full order stays in the checklist.
      <ol className="sc-guide__substeps">
        <li>
          <b>Make the update key header.</b> The <code>feather_m0</code> build checks over-the-air updates and will not compile without
          the gitignored <code>src/ota_pubkey.h</code>:
          <CopyCommand command="python3 firmware/tools/ota_release.py keygen --key ~/scout-ota.key --header firmware/src/ota_pubkey.h" />
        </li>
        <li>
          <b>Set the buoy&rsquo;s number</b> as <code>BUOY_ID</code> in <code>firmware/src/config.h</code>, then flash <code>feather_m0</code>{" "}
          (never a <code>*_downlink</code> build). It reports as <code>SCOUT-01</code>, <code>SCOUT-02</code> and so on.
        </li>
        <li>
          <b>Give it a radio key</b> so settings can reach it. Copy <code>downlink_key_example.h</code> to the gitignored{" "}
          <code>downlink_key.h</code>, put one new key in this buoy&rsquo;s row, and delete <code>SCOUT_DOWNLINK_KEY_IS_EXAMPLE</code>.
          Use the same key on the buoy and on every shore station that can hear it, and never the example key on a live buoy.
          The console never holds it.
        </li>
        <li>
          <b>Follow the full order</b> in <code>docs/engineering/first-boot-checklist.md</code>, which also covers the optional USB host
          (<code>SCOUT_CMD_KEY_&lt;id&gt;</code>).
        </li>
      </ol>
    ),
  },
  {
    title: "Power it on near a shore station",
    body: <>Add it first with <b>Add buoy</b> on Fleet, then power it on. On a normal cold start with enough battery it sends one packet
      straight away (boot hello); after a watchdog reset it is skipped — wait for the next UTC slot. In CRITICAL power mode (a flat pack, or a bench
      supply with no battery on the sense input) it sends <b>nothing</b>, slots included, until the battery recovers: Serial prints{" "}
      <code>power: … mode=CRITICAL</code> at boot. Charge or connect the pack, then reset the buoy. The dialog turns green when the shore station passes a packet on. A buoy that is not added shows up on its
      own with that same first packet.</>,
  },
  {
    title: "Give it a name",
    body: <>Open the buoy from <b>Fleet</b>, then <b>Settings</b>. The name is just a label in the console; the buoy keeps its ID.</>,
  },
];

export const PROBLEMS: readonly HelpProblem[] = [
  {
    symptom: "A buoy says Late or Silent",
    fix: (
      <>Open <b>Stations</b> first. If the shore station is silent too, the problem is on land: power, WiFi, or (on the USB setup) the computer
        is off. Run <code>journalctl -u scout-shore -f</code> on it to see. If only the buoy is quiet, it missed its slots: check the battery,
        the antenna, and that it is in range.</>
    ),
  },
  {
    symptom: "The shore station gets a 401 error",
    fix: <>Its token was revoked or typed wrong. Get a new one with <b>Add station</b> on <b>Stations</b>, hold the station&rsquo;s BOOT button for 3 seconds, and paste it on its setup page.</>,
  },
  {
    symptom: "A setting stays Pending",
    fix: <>The buoy has not sent a packet since the shore station delivered the change, or a different station is set to send its commands. Check which one on <b>Stations</b>.</>,
  },
  {
    symptom: "There is a gap in a chart",
    fix: <>The buoy was silent for more than 26 hours. It keeps every reading on its SD card. When you have the card,
      open the buoy from <b>Fleet</b>, then <b>Log</b> and <b>Import SD card</b>, and choose the .CSV files in its DATA folder. You see what would
      change first, and importing the same card twice is safe.</>,
  },
  {
    symptom: "An invite or reset email didn’t arrive",
    fix: (
      <>When an admin invites someone on <b>Team</b> or issues a reset link, the console emails it to them from console@scoutscu.com and
        says so. If it says “Couldn’t email”, or the person sees nothing (check spam), copy the link from the same window
        and send it yourself; it works the same way. Links are shown once, so if you closed it, revoke the invite and make a new one.
        Each admin can send 20 emails a day, the whole console 50. If you forgot your own password, use <b>Forgot your password?</b> on
        the sign-in page; the link arrives the same way.</>
    ),
  },
  {
    symptom: "Heat stress says “No MMM set”, or I want to read it",
    fix: (
      <>The <b>Heat stress</b> bay on the Dashboard runs NOAA Coral Reef Watch&rsquo;s method on the buoy&rsquo;s own water temperature:
        a daily mean, the HotSpot above the site&rsquo;s MMM (its warmest month&rsquo;s normal temperature), Degree Heating Weeks over
        12 weeks and the alert level, from No Stress to Alert Level 5. It needs the buoy&rsquo;s MMM: a member{" "}
        opens the buoy from <b>Fleet</b>, types its latitude and longitude under <b>Heat stress</b> and presses{" "}
        <b>Look up from NOAA</b>, or types the MMM by hand. A day counts only with at least half of its transmits (2 of 3), so a quiet
        buoy leaves a gap. The numbers are indicative: the buoy reads water temperature day and night, NOAA&rsquo;s satellite reads
        the surface at night.</>
    ),
  },
  {
    symptom: "I want an email when a buoy needs attention",
    fix: (
      <>Open <b>Settings → Notifications</b>, turn on <b>Email me when one of my alerts fires</b>, and press <b>Add alert</b>: start from a
        preset (battery low, housing humidity, water temperature, bleaching Alert Level 1, buoy silent, shore station offline) or build one. Your own alerts go only to your account
        email, at most one email per batch of readings, and each alert emails once until it clears. Use <b>Send test email</b> to
        check it arrives. Each email has a link that turns that one alert off. Guests can&rsquo;t have alerts. Each person gets at most
        10 alert emails a day and the console 30; an alert over a cap shows under <b>Recent alerts</b> instead.</>
    ),
  },
  {
    symptom: "I want the whole team told when something goes wrong",
    fix: <>An admin opens <b>Settings → Notifications</b> and presses <b>Add team alert</b>. It emails every member and admin, with nothing for them
      to turn on. Anyone can stop getting them by turning off <b>Email me team alerts</b>; the rest of the team still does.</>,
  },
];

export const ROLES: readonly { role: string; can: string }[] = [
  { role: "Guest", can: "Sees every page and every control; trying to change something says who can. Signs in with a name and email, and cannot be promoted." },
  { role: "Member", can: "Everything a guest can, plus changing buoy settings, field logs, SD card imports, dashboards, reports and API tokens." },
  { role: "Admin", can: "Everything a member can, plus managing people on Team, shore stations on Stations, buoy firmware and team alerts." },
];

export const SHORTCUTS: readonly { keys: readonly string[]; action: string; together?: boolean }[] = [
  { keys: ["G", "D"], action: "Dashboard" },
  { keys: ["G", "F"], action: "Fleet" },
  { keys: ["G", "S"], action: "Stations" },
  { keys: ["G", "R"], action: "Readings" },
  { keys: ["G", "A"], action: "Activity" },
  { keys: ["G", "E"], action: "Reports" },
  { keys: ["G", "T"], action: "Team" },
  { keys: ["G", ","], action: "Settings" },
  { keys: ["G", "V"], action: "Developer" },
  { keys: ["?"], action: "Every shortcut" },
  { keys: ["A"], action: "Ask Fred" },
  { keys: ["E"], action: "Customize (on Dashboard)" },
  { keys: ["⌘", "S"], action: "Save (on Dashboard)", together: true },
];

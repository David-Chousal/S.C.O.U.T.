/* Is a buoy alive? Live, Late or Silent against its own transmit slots, as the Fleet page works it
 * out in the browser (web/src/lib/buoy-status.ts), for Fred and the open problems. */

import { REGISTRY } from "./buoy-settings.js";
import { buoyConfig } from "./fleet.js";

const HOUR_MS = 3600 * 1000;
const DAY_S = 86400;
const SLOT_INDICES = { 1: [0], 2: [0, 2], 3: [0, 1, 2] };

/** The slots a buoy uses (seconds after midnight UTC), from its wanted count and phase. */
export function slotsFor(buoy) {
  const value = (key) => buoy.settings_wanted[REGISTRY.findIndex((s) => s.key === key)];
  const count = buoy.tx_count_reported ?? value("tx_count");
  return (SLOT_INDICES[count] ?? []).map((i) => (buoyConfig.slotsSod[i] + value("slot_phase_h") * 3600) % DAY_S).sort((a, b) => a - b);
}

/** When a buoy was last heard: its newest packet's own time, or its arrival if its clock is lost. */
export const lastHeard = (buoy) => (buoy.clock_lost ? null : buoy.reported_at) ?? buoy.last_seen_at;

/** Live / Late / Silent / Not heard / Disconnected. */
export function health(buoy, now) {
  if (buoy.disconnected_at) return "disconnected";
  const heard = lastHeard(buoy);
  if (!heard) return "not heard";
  const slots = slotsFor(buoy);
  const gaps = slots.map((s, i) => ((slots[(i + 1) % slots.length] - s + DAY_S) % DAY_S) || DAY_S);
  const gap = (slots.length > 1 ? Math.max(...gaps) * 1000 : DAY_S * 1000) + HOUR_MS;
  const age = now - heard;
  return age <= gap ? "live" : age <= 2 * gap ? "late" : "silent";
}

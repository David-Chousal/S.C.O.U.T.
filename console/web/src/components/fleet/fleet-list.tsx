"use client";

import Link from "next/link";
import { PagedRows } from "@/components/table/paged-table";
import { ActionMenu, type ActionMenuItem } from "@/components/overlays/action-menu";
import { SignalMeter } from "@/components/status/signal-meter";
import { Ago } from "@/components/ui/ago";
import { Key } from "@/components/ui/key";
import type { Buoy, RemoteSetting } from "@/lib/api/types";
import { buoyHealth, nextTransmit, runningSettings, slotsInUse, untilLabel, utcClock } from "@/lib/buoy-status";
import { ago, lastHeard, packetsADay } from "@/lib/format";

/** "3 a day", with what was asked when it differs: "1 a day asked". */
export function transmitsLabel(buoy: Buoy): { main: string; sub: string } {
  const reported = buoy.tx_count_reported;
  const requested = buoy.tx_count_requested;
  const main = reported ? packetsADay(reported) : "Not reported yet";
  if (requested && requested !== reported) return { main, sub: `${requested} a day asked` };
  return { main, sub: requested ? "as asked" : "default" };
}

/** Readings in the last 7 days against what the buoy's schedule should send: "20 of 21" (audit 1, F4). */
function readingsLabel(buoy: Buoy): string {
  const got = buoy.readings_7d ?? 0;
  return buoy.tx_count_reported ? `${got} of ${buoy.tx_count_reported * 7}` : String(got);
}

interface FleetListProps {
  buoys: Buoy[];
  remote: RemoteSetting[];
  slotsSod: number[];
  /** The time status is judged at; the page advances it as it refreshes. */
  now: number;
  /** Admins can disconnect a buoy, and delete one already disconnected. */
  canManage?: boolean;
  onDisconnect?: (buoy: Buoy) => void;
  onDelete?: (buoy: Buoy) => void;
  /** Members and admins can log work on a buoy from its menu. */
  onLog?: (buoy: Buoy) => void;
}

function menuFor(buoy: Buoy, { canManage, onDisconnect, onLog }: Pick<FleetListProps, "canManage" | "onDisconnect" | "onLog">): ActionMenuItem[] {
  const items: ActionMenuItem[] = [
    ...(onLog ? [{ label: "Log a visit", icon: "plus" as const, onSelect: () => onLog(buoy) }] : []),
    { label: "Buoy page", icon: "info", href: `/fleet/?buoy=${buoy.buoy_id}` },
    { label: "Readings", icon: "data", href: `/readings/?buoy=${buoy.buoy_id}` },
    { label: "Settings", icon: "settings", href: `/fleet/?buoy=${buoy.buoy_id}&tab=settings` },
  ];
  if (canManage && onDisconnect) items.push({ label: "Disconnect", icon: "close", danger: true, onSelect: () => onDisconnect(buoy) });
  return items;
}

/** Every buoy on one row: how often it sends, when it was last heard, when it next transmits,
 * whether it is alive and connected, and a ⋯ menu (its readings, its settings, disconnect). A
 * disconnected buoy shows a delete key instead. */
export function FleetList({ buoys, remote, slotsSod, now, canManage = false, onDisconnect, onDelete, onLog }: FleetListProps) {
  return (
    <PagedRows rows={buoys} noun="buoys">
      {(rows) => (
        <table className="sc-table sc-fleet-table sc-table--rows-link">
          <thead>
            <tr>
              <th scope="col">Buoy</th><th scope="col">Transmits</th><th scope="col">Last heard</th>
              <th scope="col">Next packet</th><th scope="col" className="n">Battery (V)</th>
              <th scope="col" className="n">7 d readings</th><th scope="col">Status</th>
              <th scope="col"><span className="sc-visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((buoy) => {
              const running = runningSettings(buoy, remote);
              const slots = slotsInUse(slotsSod, running.tx_count, running.slot_phase_h);
              const off = Boolean(buoy.disconnected_at);
              const health = off ? { state: "off" as const, lit: 0, word: "Disconnected" } : buoyHealth(lastHeard(buoy), slots, now);
              const next = off ? null : nextTransmit(slots, now);
              const transmits = transmitsLabel(buoy);
              return (
                <tr key={buoy.buoy_id}>
                  <th scope="row"><Link className="sc-row-link" href={`/fleet/?buoy=${buoy.buoy_id}`}>{buoy.label}</Link></th>
                  <td>{transmits.main}</td>
                  <td><Ago ms={lastHeard(buoy)} /></td>
                  {/* One line per cell: the ID, what was asked, a lost clock and an unconfirmed slot are on the buoy page. */}
                  <td>{!next ? <span className="sc-help">None</span> : health.state === "ok" ? `${untilLabel(next, now)} · ${utcClock(next)}`
                    : <span className="sc-help" title="Not confirmed: the buoy has not been heard on schedule">{utcClock(next)}</span>}</td>
                  <td className="n">{buoy.battery_v ?? <span className="sc-help">Not measured</span>}</td>
                  <td className="n">{readingsLabel(buoy)}</td>
                  <td>
                    <SignalMeter state={health.state} lit={health.lit} word={health.word} />
                    {/* On phones the Last heard column is hidden, so a quiet buoy's status carries its age (audit 1, R6). */}
                    {health.state !== "ok" && lastHeard(buoy) ? <span className="sc-fleet-table__age">· {ago(lastHeard(buoy), now).replace(" ago", "")}</span> : null}
                  </td>
                  <td className="sc-fleet-table__go">
                    {off ? (
                      <Key variant="danger" iconOnly icon="trash" aria-label={`Delete ${buoy.label}`} title="Delete from the console"
                        disabled={!onDelete} locked={canManage ? undefined : "Only an admin can delete a buoy. Ask an admin."} onClick={() => onDelete?.(buoy)} />
                    ) : <ActionMenu label={`Actions for ${buoy.label}`} items={menuFor(buoy, { canManage, onDisconnect, onLog })} />}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </PagedRows>
  );
}

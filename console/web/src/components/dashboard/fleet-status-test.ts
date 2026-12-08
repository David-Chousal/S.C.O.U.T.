import { describe, expect, test } from "vitest";
import { fleetStatus, type StatusInput } from "./fleet-status";

const NOW = Date.UTC(2026, 11, 3, 12);
const DAY = 24 * 3600 * 1000;
const row = (id: number, label: string, state: StatusInput["state"], heard: number | null): StatusInput => ({ id, label, state, heard });

describe("fleetStatus", () => {
  test("a silent buoy makes the fleet failed, named with when it was last heard", () => {
    const s = fleetStatus([row(1, "SCOUT-01", "failed", NOW - 15 * DAY), row(2, "SCOUT-02", "ok", NOW)], NOW);
    expect(s.tone).toBe("failed");
    expect(s.headline).toBe("1 buoy silent");
    expect(s.detail).toBe("SCOUT-01 last heard 15 days ago (Wed 18 Nov 2026, 12:00 UTC).");
    expect(s.action).toEqual({ label: "Open SCOUT-01", href: "/fleet/?buoy=1" });
  });

  test("late buoys are caution", () => {
    const s = fleetStatus([row(1, "A", "stale", NOW - DAY / 2), row(2, "B", "stale", NOW - DAY / 3)], NOW);
    expect(s.tone).toBe("caution");
    expect(s.headline).toBe("2 buoys late");
  });

  test("all live is ok", () => {
    const s = fleetStatus([row(1, "A", "ok", NOW), row(2, "B", "ok", NOW), row(3, "C", "off", null)], NOW);
    expect(s.tone).toBe("ok");
    expect(s.headline).toBe("All 2 buoys live");
  });

  test("a buoy never heard says so", () => {
    const s = fleetStatus([row(1, "New", "failed", null)], NOW);
    expect(s.detail).toBe("New has never been heard.");
  });
});

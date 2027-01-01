import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import estimates from "../../../worker/battery-life.json";
import { freshness } from "@/components/stations/stations-board";
import type { Estimates } from "./api/types";
import { agoWords, dayMonth, hoverTime, hoverTimeLocal, lastHeard, lifeFor, months, packetLabel, plural, proseTime, proseTimeLocal, tableTime } from "./format";
import { can, needs } from "./session";

const HOUR = 3600 * 1000;

describe("format", () => {
  test("plural picks the right word", () => {
    expect(plural(1, "person", "people")).toBe("1 person");
    expect(plural(3, "person", "people")).toBe("3 people");
  });

  test("lifeFor reads the shared battery-life export", () => {
    const life = lifeFor(estimates as Estimates, 3, 2);
    expect(life.best?.days).toBeGreaterThan(life.pessimistic?.days ?? Infinity);
    expect(months(life.best)).toMatch(/^\d+\.\d mo$/);
    expect(months(undefined)).toBe("—");
  });
});

describe("station freshness", () => {
  const now = Date.UTC(2026, 9, 26, 12);
  test("never, live, stale, silent", () => {
    expect(freshness(null, now, 9 * HOUR).word).toBe("Never");
    expect(freshness(now - 8 * HOUR, now, 9 * HOUR).state).toBe("ok");
    expect(freshness(now - 10 * HOUR, now, 9 * HOUR).state).toBe("stale");
    expect(freshness(now - 25 * HOUR, now, 9 * HOUR).state).toBe("failed");
  });
});

describe("session roles mirror the Worker", () => {
  test("every action needs the same role as console/worker/roles.js says", () => {
    // vitest runs from console/web.
    const worker = readFileSync(resolve(process.cwd(), "../worker/roles.js"), "utf8");
    const pairs = [...worker.matchAll(/"([a-z.]+)": "(guest|member|admin)"/g)].map((m) => [m[1], m[2]]);
    expect(pairs.length).toBeGreaterThan(5);
    for (const [action, role] of pairs) expect(needs(action as Parameters<typeof needs>[0])).toBe(role);
  });

  test("guests change nothing; members change settings; admins everything", () => {
    expect(can("guest", "settings.write")).toBe(false);
    expect(can("member", "settings.write")).toBe(true);
    expect(can("member", "devices.write")).toBe(false);
    expect(can("admin", "users.disable")).toBe(true);
  });
});

describe("a buoy whose clock was lost", () => {
  const good = { clock_lost: 0, reported_at: Date.UTC(2026, 2, 1), last_seen_at: Date.UTC(2026, 2, 5) };
  const lost = { ...good, clock_lost: 1 };

  test("is judged by when its row arrived, not by its own timestamp", () => {
    expect(lastHeard(good)).toBe(good.reported_at);
    expect(lastHeard(lost)).toBe(lost.last_seen_at);
  });

  test("says so instead of showing a time it cannot vouch for", () => {
    expect(packetLabel(good)).toBe("newest packet");
    expect(packetLabel(lost)).toBe("buoy clock lost · last heard");
  });
});

describe("copy-guide formats", () => {
  const T = Date.UTC(2026, 10, 18, 21, 3);

  test("prose time: weekday, day, short month, year, time, zone (the year always, 2026-12-08)", () => {
    expect(proseTime(T)).toBe("Wed 18 Nov 2026, 21:03 UTC");
  });

  test("prose time in a local zone keeps the format and names the zone", () => {
    expect(proseTimeLocal(T, "America/Los_Angeles")).toBe("Wed 18 Nov 2026, 13:03 PST");
  });

  test("relative time in words for sentences", () => {
    expect(agoWords(T, T + 15 * 24 * 3600 * 1000)).toBe("15 days ago");
    expect(agoWords(T, T + 3 * 3600 * 1000)).toBe("3 hours ago");
    expect(agoWords(T, T + 60 * 1000)).toBe("1 minute ago");
    expect(agoWords(T, T + 20 * 1000)).toBe("just now");
  });
});

describe("tableTime", () => {
  test("day, short month, year and 24 h time, the year always", () => {
    expect(tableTime(Date.UTC(2026, 10, 18, 21, 3))).toBe("18 Nov 2026 21:03");
    expect(tableTime(Date.UTC(2025, 10, 18, 21, 3))).toBe("18 Nov 2025 21:03");
  });
});

describe("dayMonth", () => {
  test("writes a date without a time as day, short month and year", () => {
    expect(dayMonth(Date.UTC(2026, 10, 18, 21, 3))).toBe("18 Nov 2026");
  });
  test("any year reads the same way", () => {
    expect(dayMonth(Date.UTC(2025, 10, 18))).toBe("18 Nov 2025");
  });
});

describe("hoverTime", () => {
  test("writes a hover readout as a table cell with the zone", () => {
    expect(hoverTime(Date.UTC(2026, 10, 18, 21, 3))).toBe("18 Nov 2026 21:03 UTC");
  });
});

describe("hoverTimeLocal", () => {
  test("writes the same readout in a named zone, midnight as 00", () => {
    expect(hoverTimeLocal(Date.UTC(2026, 10, 18, 21, 3), "America/Los_Angeles")).toBe("18 Nov 2026 13:03 PST");
    expect(hoverTimeLocal(Date.UTC(2026, 10, 18, 8, 5), "America/Los_Angeles")).toBe("18 Nov 2026 00:05 PST");
  });
});

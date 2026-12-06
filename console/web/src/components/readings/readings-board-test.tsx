import { afterEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { api } from "@/lib/api/client";
import type { Buoy, Fleet, Reading } from "@/lib/api/types";
import { DEFAULT_PREFERENCES } from "@/lib/preferences";
import { PreferencesContext } from "@/lib/preferences-context";
import { ReadingsBoard } from "./readings-board";

const buoy = (buoy_id: number, label: string): Buoy => ({
  buoy_id, label, tx_count_requested: null, requested_by: null, requested_at: null, tx_count_reported: 3, cmd_rejected: 0,
  reported_at: 0, last_seen_at: 0, clock_lost: 0, command_device_id: null, state: "default",
  settings_requested: {}, settings_wanted: [], settings_digest_wanted: "e674", settings_digest_reported: null, settings_state: "default",
});
const reading = (seq: number, temp: string, flags = ""): Reading => ({
  buoy_id: "SCOUT-01", record_seq: String(seq), timestamp_utc: `2026-10-30T0${seq}:10:00Z`, temp_c: temp,
  turbidity_fau: "1.20", battery_v: "3.31", internal_humidity_pct: "", flags,
});

function renderBoard(readings: Reading[], buoys = [buoy(1, "Reef north"), buoy(2, "Reef south")]) {
  vi.spyOn(api, "fleet").mockResolvedValue({ buoys } as Fleet);
  const load = vi.spyOn(api, "readings").mockResolvedValue({ readings });
  render(<PreferencesContext value={{ preferences: DEFAULT_PREFERENCES, update: vi.fn(), stored: true }}><ReadingsBoard /></PreferencesContext>);
  return load;
}

afterEach(() => vi.restoreAllMocks());

describe("ReadingsBoard", () => {
  test("shows the newest values up top and every reading in a table", async () => {
    renderBoard([reading(2, "26.4"), reading(1, "26.1")]);
    const latest = await screen.findByRole("region", { name: "Latest reading" });
    expect(within(latest).getByText("26.4")).toBeDefined();
    const rows = screen.getAllByRole("row");
    expect(rows).toHaveLength(3);
    expect(within(rows[2]).getByText("26.1")).toBeDefined();
  });

  test("a heading sorts the table by that column", async () => {
    renderBoard([reading(2, "26.4"), reading(1, "26.1"), reading(3, "25.9")]);
    await screen.findByRole("region", { name: "Latest reading" });
    expect(screen.getByRole("columnheader", { name: "Taken (UTC)" }).getAttribute("aria-sort")).toBe("descending");
    fireEvent.click(screen.getByRole("button", { name: "Water (°C)" }));
    const cells = screen.getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell")[1].textContent);
    expect(cells).toEqual(["25.9", "26.1", "26.4"]);
  });

  test("a value that was not measured says so, not a bare dash", async () => {
    renderBoard([reading(1, "26.1")]);
    const latest = await screen.findByRole("region", { name: "Latest reading" });
    expect(within(latest).getAllByText("Not measured").length).toBeGreaterThan(0);
  });

  test("the zone sits once in the header; cells read as day, month and time", async () => {
    renderBoard([reading(1, "26.1")]);
    await screen.findByRole("region", { name: "Latest reading" });
    expect(screen.getByRole("columnheader", { name: "Taken (UTC)" })).toBeDefined();
    expect(screen.getByText("30 Oct 01:10")).toBeDefined();
  });

  test("with one buoy there is no buoy picker", async () => {
    renderBoard([reading(1, "26.1")], [buoy(1, "Reef north")]);
    await screen.findByRole("region", { name: "Latest reading" });
    expect(screen.queryByRole("radiogroup", { name: "Buoy" })).toBeNull();
  });

  test("switching buoy loads that buoy's readings", async () => {
    const load = renderBoard([reading(1, "26.1")]);
    await screen.findByRole("region", { name: "Latest reading" });
    await userEvent.click(screen.getByRole("radio", { name: "Reef south" }));
    expect(load).toHaveBeenLastCalledWith(2, 50);
  });

  test("says so when a buoy has no readings yet", async () => {
    renderBoard([]);
    expect(await screen.findByText(/No readings yet/)).toBeDefined();
  });
});

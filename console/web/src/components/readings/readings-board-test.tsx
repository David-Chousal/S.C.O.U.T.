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
  turbidity_v: "1.341", turbidity_fau: "", battery_v: "3.31", internal_humidity_pct: "", flags,
});

/** n readings an hour apart, newest first from 18 Nov 2026. */
const hourly = (n: number) => Array.from({ length: n }, (_, i) => ({ ...reading(1, "26.1"), record_seq: String(200 - i), timestamp_utc: new Date(Date.UTC(2026, 10, 18) - i * 3600_000).toISOString().slice(0, 19) + "Z" }));

function renderBoard(readings: Reading[], buoys = [buoy(1, "Reef north"), buoy(2, "Reef south")]) {
  vi.spyOn(api, "fleet").mockResolvedValue({ buoys } as Fleet);
  const load = vi.spyOn(api, "readingsPage").mockResolvedValue({ readings });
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

  test("a column with no value in any reading is one sentence, not a column of blanks (CP5)", async () => {
    renderBoard([reading(2, "26.4"), reading(1, "26.1")]);
    await screen.findByRole("region", { name: "Latest reading" });
    expect(screen.getByText("Not measured in these readings: housing humidity.")).toBeDefined();
    expect(screen.queryByRole("columnheader", { name: /Housing humidity/ })).toBeNull();
  });

  test("turbidity shows the sensor's voltage, as the Dashboard does, until it is calibrated to FAU", async () => {
    renderBoard([reading(1, "26.1")]);
    const latest = await screen.findByRole("region", { name: "Latest reading" });
    expect(within(latest).getByText("1.341")).toBeDefined();
    expect(screen.getByRole("columnheader", { name: /Turbidity sensor \(V\)/ })).toBeDefined();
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
    expect(screen.getByText("30 Oct 2026 01:10")).toBeDefined();
  });

  test("with one buoy there is no buoy picker", async () => {
    renderBoard([reading(1, "26.1")], [buoy(1, "Reef north")]);
    await screen.findByRole("region", { name: "Latest reading" });
    expect(screen.queryByRole("button", { name: "Buoy" })).toBeNull();
  });

  test("switching buoy loads that buoy's readings", async () => {
    const load = renderBoard([reading(1, "26.1")]);
    await screen.findByRole("region", { name: "Latest reading" });
    await userEvent.click(screen.getByRole("button", { name: "Buoy" }));
    await userEvent.click(screen.getByRole("option", { name: "Reef south" }));
    expect(load).toHaveBeenLastCalledWith(2, expect.any(String), expect.any(String), 100);
  });

  test("an empty range says so and offers all history", async () => {
    const load = renderBoard([]);
    expect(await screen.findByText("No readings in the last 7 days")).toBeDefined();
    await userEvent.click(screen.getByRole("button", { name: "Show all history" }));
    expect(load).toHaveBeenLastCalledWith(expect.any(Number), "2020-01-01T00:00:00Z", expect.any(String), 100);
  });

  test("a range picker sets the window the page asks for (RD1)", async () => {
    const load = renderBoard([reading(1, "26.1")]);
    await screen.findByRole("region", { name: "Latest reading" });
    await userEvent.click(screen.getByRole("button", { name: "Time range" }));
    await userEvent.click(screen.getByRole("option", { name: "Last 30 days" }));
    const [, from, to] = load.mock.lastCall ?? [];
    expect(Date.parse(String(to)) - Date.parse(String(from))).toBe(30 * 86400_000);
  });

  test("the table shows 20 rows at a time; the pager moves between them", async () => {
    renderBoard(hourly(45));
    await screen.findByRole("region", { name: "Latest reading" });
    expect(screen.getAllByRole("row")).toHaveLength(21);
    expect(screen.getByText("1–20 of 45 readings")).toBeDefined();
    expect(screen.getByRole("button", { name: "Previous page" })).toHaveProperty("disabled", true);
    await userEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(screen.getByText("41–45 of 45 readings")).toBeDefined();
    expect(screen.getByRole("button", { name: "Next page" })).toHaveProperty("disabled", true);
    await userEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(screen.getByRole("button", { name: "Page 2" }).getAttribute("aria-current")).toBe("page");
    await userEvent.click(screen.getByRole("button", { name: "First page" }));
    expect(screen.getByText("1–20 of 45 readings")).toBeDefined();
  });

  test("rows per page changes how many rows show and returns to the first page", async () => {
    renderBoard(hourly(45));
    await screen.findByRole("region", { name: "Latest reading" });
    await userEvent.click(screen.getByRole("button", { name: "Page 2" }));
    await userEvent.click(screen.getByRole("button", { name: "Rows per page" }));
    await userEvent.click(screen.getByRole("option", { name: "50" }));
    expect(screen.getAllByRole("row")).toHaveLength(46);
    expect(screen.getByText("1–45 of 45 readings")).toBeDefined();
  });

  test("Next past the last loaded row fetches the next batch back, ending before the oldest row (RD1)", async () => {
    const load = renderBoard(hourly(100));
    await screen.findByRole("region", { name: "Latest reading" });
    await userEvent.click(screen.getByRole("button", { name: "Last loaded page" }));
    expect(load).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(load.mock.lastCall?.[2]).toBe("2026-11-13T20:59:59Z");
  });

  test("a value outside the sensor's range is marked Fail (RD1)", async () => {
    renderBoard([reading(2, "150"), reading(1, "26.1")]);
    await screen.findByRole("region", { name: "Latest reading" });
    expect(screen.getByText("Fail")).toBeDefined();
  });
});

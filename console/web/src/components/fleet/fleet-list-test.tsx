import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import firmware from "../../../../worker/buoy-config.json";
import type { Buoy, RemoteSetting } from "@/lib/api/types";
import { FleetList, transmitsLabel } from "./fleet-list";

const REMOTE = firmware.remote as RemoteSetting[];

function buoy(overrides: Partial<Buoy> = {}): Buoy {
  return {
    buoy_id: 1, label: "SCOUT-01", tx_count_requested: null, requested_by: null, requested_at: null,
    tx_count_reported: 3, cmd_rejected: 0, reported_at: 0, last_seen_at: 0, clock_lost: 0, command_device_id: "d1", state: "default",
    settings_requested: {}, settings_wanted: REMOTE.map((s) => s.default), settings_digest_wanted: "e674",
    settings_digest_reported: "e674", settings_state: "default", ...overrides,
  };
}

describe("FleetList", () => {
  test("says what was asked only when it differs from what the buoy reports", () => {
    expect(transmitsLabel(buoy())).toEqual({ main: "3 packets a day", sub: "default" });
    expect(transmitsLabel(buoy({ tx_count_requested: 1 }))).toEqual({ main: "3 packets a day", sub: "1 a day asked" });
    expect(transmitsLabel(buoy({ tx_count_reported: null })).main).toBe("Not reported yet");
  });

  test("each row links to its buoy page; a buoy that is not live gets an unconfirmed next time", () => {
    const now = Date.now();
    render(<FleetList buoys={[buoy({ reported_at: now - 60_000 }), buoy({ buoy_id: 2, label: "Reef south", reported_at: null, last_seen_at: null })]}
      remote={REMOTE} slotsSod={firmware.slotsSod} now={now} />);
    expect(screen.getByText("Live")).toBeDefined();
    expect(screen.getByText("Never heard")).toBeDefined();
    const headers = screen.getAllByRole("columnheader").map((h) => h.textContent);
    expect(headers).toEqual(["Buoy", "Transmits", "Last heard", "Next packet", "Battery (V)", "7 d readings", "Status", "Actions"]);
    expect(screen.getAllByText(/^in \d.* · \d\d:\d\d UTC$/).length).toBe(1);
    expect(screen.getByTitle(/Not confirmed/).textContent).toMatch(/^\d\d:\d\d UTC$/);
    expect(screen.getByRole("link", { name: "Reef south" }).getAttribute("href")).toMatch(/^\/fleet\/?\?buoy=2$/);
  });

  test("battery and readings over 7 days sit beside the status (F4); a quiet buoy's status carries its age for phones (R6)", () => {
    const now = Date.now();
    render(<FleetList buoys={[buoy({ reported_at: now - 15 * 86400_000, battery_v: "4.05", readings_7d: 0 }), buoy({ buoy_id: 2, label: "Reef south", reported_at: now - 60_000, readings_7d: 20 })]}
      remote={REMOTE} slotsSod={firmware.slotsSod} now={now} />);
    expect(screen.getByText("4.05")).toBeDefined();
    expect(screen.getByText("Not measured")).toBeDefined();
    expect(screen.getByText("0 of 21")).toBeDefined();
    expect(screen.getByText("20 of 21")).toBeDefined();
    expect(screen.getByText("· 15 d")).toBeDefined();
  });

  test("each buoy's ⋯ menu opens its page, its readings and its settings; admins also get Disconnect", async () => {
    const onDisconnect = vi.fn();
    render(<FleetList buoys={[buoy({ buoy_id: 2, label: "Reef south" })]} remote={REMOTE} slotsSod={firmware.slotsSod} now={Date.now()}
      canManage onDisconnect={onDisconnect} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions for Reef south" }));
    expect(screen.getByRole("menuitem", { name: "Buoy page" }).getAttribute("href")).toMatch(/^\/fleet\/?\?buoy=2$/);
    expect(screen.getByRole("menuitem", { name: "Readings" }).getAttribute("href")).toMatch(/^\/readings\/?\?buoy=2$/);
    expect(screen.getByRole("menuitem", { name: "Settings" }).getAttribute("href")).toMatch(/^\/fleet\/?\?buoy=2&tab=settings$/);
    await userEvent.click(screen.getByRole("menuitem", { name: "Disconnect" }));
    expect(onDisconnect).toHaveBeenCalledWith(expect.objectContaining({ buoy_id: 2 }));
  });

  test("members see no Disconnect; a disconnected buoy shows Disconnected and a delete key instead of the menu", async () => {
    const onDelete = vi.fn();
    render(<FleetList buoys={[buoy({ buoy_id: 1, label: "Reef north" }), buoy({ buoy_id: 2, label: "Reef south", disconnected_at: 1 })]}
      remote={REMOTE} slotsSod={firmware.slotsSod} now={Date.now()} canManage onDelete={onDelete} onDisconnect={vi.fn()} />);
    expect(screen.getByText("Disconnected")).toBeDefined();
    await userEvent.click(screen.getByRole("button", { name: "Delete Reef south" }));
    expect(onDelete).toHaveBeenCalledWith(expect.objectContaining({ buoy_id: 2 }));
    expect(screen.queryByRole("button", { name: "Actions for Reef south" })).toBeNull();
  });

  test("without the admin role the menu has no Disconnect", async () => {
    render(<FleetList buoys={[buoy({ buoy_id: 1, label: "Reef north" })]} remote={REMOTE} slotsSod={firmware.slotsSod} now={Date.now()} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions for Reef north" }));
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["Buoy page", "Readings", "Settings"]);
  });

  test("Log a visit is in the menu only for someone who may write the log", async () => {
    const onLog = vi.fn();
    const props = { buoys: [buoy({ buoy_id: 2, label: "Reef south" })], remote: REMOTE, slotsSod: firmware.slotsSod, now: Date.now() };
    const { rerender } = render(<FleetList {...props} onLog={onLog} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions for Reef south" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Log a visit" }));
    expect(onLog).toHaveBeenCalledWith(expect.objectContaining({ buoy_id: 2 }));
    rerender(<FleetList {...props} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions for Reef south" }));
    expect(screen.queryByRole("menuitem", { name: "Log a visit" })).toBeNull();
  });
});

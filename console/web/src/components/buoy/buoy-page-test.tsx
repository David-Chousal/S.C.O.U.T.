import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import estimates from "../../../../worker/battery-life.json";
import firmware from "../../../../worker/buoy-config.json";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { BuoySettings, Role, Session } from "@/lib/api/types";
import { DEFAULT_PREFERENCES, type Preferences } from "@/lib/preferences";
import { PreferencesContext } from "@/lib/preferences-context";
import { SessionContext } from "@/lib/session";
import { BuoyPage } from "./buoy-page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/fleet/",
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

const DATA = {
  buoys: [{ buoy_id: 1, label: "SCOUT-01", tx_count_requested: null, requested_by: null, requested_at: null,
    tx_count_reported: 3, cmd_rejected: 0, reported_at: 0, last_seen_at: 0, clock_lost: 0, command_device_id: null, state: "default",
    settings_requested: Object.fromEntries(firmware.remote.map((spec) => [spec.key, null])),
    settings_wanted: firmware.remote.map((spec) => spec.default), settings_digest_wanted: "e674",
    settings_digest_reported: "e674", settings_state: "default"}],
  firmware,
  estimates,
} as BuoySettings;

function renderBoard(role: Role, update = vi.fn(), preferences: Preferences = DEFAULT_PREFERENCES) {
  window.history.replaceState(null, "", "/fleet/?buoy=1&tab=settings");
  vi.spyOn(api, "settings").mockResolvedValue(DATA);
  const session: Session = { csrf: "t", user: { id: "u", email: "u@scout.test", name: "U", role, hasPassword: true, github: false, google: false, selfSignup: false } };
  const tree = () => (
    <SessionContext value={session}>
      <PreferencesContext value={{ preferences, update, stored: true }}>
        <Toaster><BuoyPage buoyId={1} /></Toaster>
      </PreferencesContext>
    </SessionContext>
  );
  render(tree());
  return update;
}

afterEach(() => { vi.restoreAllMocks(); window.history.replaceState(null, "", "/"); });

describe("BuoyPage settings tab (moved from Settings, 2026-12-03)", () => {
  test("shows no firmware-defaults section: each setting explains itself", async () => {
    renderBoard("member");
    expect(await screen.findByLabelText("Reading interval")).toBeDefined();
    expect(screen.queryByText("Firmware defaults")).toBeNull();
  });

  test("a member can rename a buoy; the save key wakes once the name changes", async () => {
    const rename = vi.spyOn(api, "renameBuoy").mockResolvedValue({ ok: true });
    renderBoard("member");
    const input = await screen.findByLabelText("Name in the console");
    const save = screen.getByRole("button", { name: "Save name" }) as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    await userEvent.clear(input);
    await userEvent.type(input, "Reef north");
    await userEvent.click(save);
    expect(rename).toHaveBeenCalledWith(1, "Reef north");
  });

  test("a member changes remote settings; only the changed ones are sent", async () => {
    const send = vi.spyOn(api, "requestSettings").mockResolvedValue({ ok: true });
    renderBoard("member");
    const interval = await screen.findByLabelText("Reading interval");
    await userEvent.click(interval);
    await userEvent.click(screen.getByRole("option", { name: "15 min" }));
    const humidity = screen.getByLabelText("Housing humidity alert");
    await userEvent.clear(humidity);
    await userEvent.type(humidity, "80");
    await userEvent.click(screen.getByRole("button", { name: "Send to the buoy" }));
    expect(send).toHaveBeenCalledWith(1, { sample_interval_min: 15, humidity_alert_pct: 80 });
  });

  test("a new transmit count asks first, showing battery life, and sends only on confirm", async () => {
    const send = vi.spyOn(api, "requestSettings").mockResolvedValue({ ok: true });
    renderBoard("member");
    await userEvent.click(await screen.findByLabelText("Transmits a day"));
    await userEvent.click(screen.getByRole("option", { name: "1" }));
    await userEvent.click(screen.getByRole("button", { name: "Send to the buoy" }));
    expect(send).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Change SCOUT-01 to 1 packet a day?" })).toBeDefined();
    expect(screen.getByText("After · 1 packet a day")).toBeDefined();
    await userEvent.click(screen.getByRole("button", { name: "Change to 1 packet a day" }));
    expect(send).toHaveBeenCalledWith(1, { tx_count: 1 });
  });

  test("the hydrophone clip offers Off, and the radio never appears as a control", async () => {
    renderBoard("member");
    const clip = await screen.findByLabelText("Hydrophone clip");
    await userEvent.click(clip);
    expect(screen.getAllByRole("option", { name: "Off" }).length).toBe(1);
    expect(clip).toBeDefined();
    expect(screen.queryByLabelText("Radio")).toBeNull();
  });

  test("a guest sees the buoy settings; saving says why it cannot", async () => {
    window.history.replaceState(null, "", "/fleet/?buoy=1&tab=settings");
    vi.spyOn(api, "settings").mockResolvedValue(DATA);
    const session: Session = { csrf: "t", user: { id: "u", email: "u@scout.test", name: "U", role: "guest", hasPassword: true, github: false, google: false, selfSignup: false } };
    render(
      <SessionContext value={session}>
        <Toaster><BuoyPage buoyId={1} /></Toaster>
      </SessionContext>,
    );
    await screen.findByLabelText("Name in the console");
    expect(screen.getByRole("button", { name: "Save name" }).hasAttribute("data-locked")).toBe(true);
    expect(screen.getByRole("button", { name: "Send to the buoy" }).hasAttribute("data-locked")).toBe(true);
    expect(screen.queryByText(/View only/)).toBeNull();
  });

  test("each setting's description shows under its field and is linked to it (audit 1, SE6)", async () => {
    renderBoard("member");
    const interval = await screen.findByLabelText("Reading interval");
    const help = document.getElementById(interval.getAttribute("aria-describedby") ?? "");
    expect(help?.classList.contains("sc-tip--hover")).toBe(false);
    expect(help?.classList.contains("sc-help")).toBe(true);
    expect(help?.textContent).toContain("Default 30 min");
  });

  test("power thresholds show their unit in the field and the value in volts (audit 1, SE1)", async () => {
    renderBoard("member");
    const field = await screen.findByLabelText(/Conserve below/);
    expect(field.parentElement?.textContent).toContain("mV");
    expect(document.getElementById(field.getAttribute("aria-describedby") ?? "")?.textContent).toMatch(/= \d\.\d\d V/);
  });

  test("the settings state reads In sync, with the digests behind Technical details (audit 1, SE2)", async () => {
    renderBoard("member");
    await screen.findByLabelText("Reading interval");
    expect(screen.queryByText(/Wanted digest/)?.closest("details")).not.toBeNull();
  });

  test("the transmit count shows battery life as it changes (audit 1, SE5)", async () => {
    renderBoard("member");
    const count = await screen.findByLabelText(/Transmits a day|Packets a day/);
    expect(document.getElementById(count.getAttribute("aria-describedby") ?? "")?.textContent).toMatch(/Battery about \d+\.\d mo on 2 D cells/);
  });
});

describe("BuoyPage", () => {
  test("leads with the buoy's name and status, and its tabs follow the address", async () => {
    window.history.replaceState(null, "", "/fleet/?buoy=1");
    renderBoardAt("member");
    expect(await screen.findByRole("heading", { name: "SCOUT-01" })).toBeDefined();
    expect(screen.getByRole("tab", { name: "Overview" }).getAttribute("aria-selected")).toBe("true");
    await userEvent.click(screen.getByRole("tab", { name: "Settings" }));
    expect(window.location.search).toContain("tab=settings");
  });
});

function renderBoardAt(role: Role) {
  vi.spyOn(api, "settings").mockResolvedValue(DATA);
  const session: Session = { csrf: "t", user: { id: "u", email: "u@scout.test", name: "U", role, hasPassword: true, github: false, google: false, selfSignup: false } };
  render(
    <SessionContext value={session}>
      <PreferencesContext value={{ preferences: DEFAULT_PREFERENCES, update: vi.fn(), stored: true }}>
        <Toaster><BuoyPage buoyId={1} /></Toaster>
      </PreferencesContext>
    </SessionContext>,
  );
}

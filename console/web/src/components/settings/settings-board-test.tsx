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
import { SettingsBoard } from "./settings-board";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/settings/",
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
  vi.spyOn(api, "settings").mockResolvedValue(DATA);
  vi.spyOn(api, "account").mockResolvedValue({
    account: { name: "U", email: "u@scout.test", role, created_at: 0, self_signup: false },
    methods: { password: true, github: { connected: false, available: false }, google: { connected: false, available: false } },
    two_factor: { on: false, available: true, enabled_at: null, codes_left: 0 },
    confirmed: true, sessions: [],
  });
  const session: Session = { csrf: "t", user: { id: "u", email: "u@scout.test", name: "U", role, hasPassword: true, github: false, google: false, selfSignup: false } };
  const tree = () => (
    <SessionContext value={session}>
      <PreferencesContext value={{ preferences, update, stored: true }}>
        <Toaster><SettingsBoard /></Toaster>
      </PreferencesContext>
    </SessionContext>
  );
  const { rerender } = render(tree());
  lastRerender = () => rerender(tree());
  return update;
}

let lastRerender = () => {};

afterEach(() => vi.restoreAllMocks());

describe("SettingsBoard", () => {
  test("holds only you and this browser: buoy settings live on each buoy's page", async () => {
    renderBoard("member");
    expect(screen.queryByRole("tab", { name: "Buoys" })).toBeNull();
    expect((await screen.findByRole("tab", { name: "Account" })).getAttribute("aria-selected")).toBe("true");
  });

  test("the Account tab holds sign out, and ?tab=account opens it", async () => {
    window.history.replaceState(null, "", "/settings/?tab=account");
    renderBoard("member");
    expect(await screen.findByRole("button", { name: "Sign out" })).toBeDefined();
    expect(screen.getByRole("tab", { name: "Account" }).getAttribute("aria-selected")).toBe("true");
    window.history.replaceState(null, "", "/");
  });

  test("?tab=notifications opens the Notifications tab", async () => {
    vi.spyOn(api, "alerts").mockRejectedValue(new Error("Sign in first."));
    vi.spyOn(api, "fleet").mockRejectedValue(new Error("Sign in first."));
    window.history.replaceState(null, "", "/settings/?tab=notifications");
    renderBoard("member");
    expect(screen.getByRole("tab", { name: "Notifications" }).getAttribute("aria-selected")).toBe("true");
    expect(await screen.findByText("Sign in first.")).toBeDefined();
    window.history.replaceState(null, "", "/");
  });

  test("a link to ?tab=account switches tabs even when Settings is already open", async () => {
    window.history.replaceState(null, "", "/settings/?tab=browser");
    renderBoard("member");
    expect((await screen.findByRole("tab", { name: "This browser" })).getAttribute("aria-selected")).toBe("true");
    window.history.replaceState(null, "", "/settings/?tab=account");
    lastRerender();
    expect(screen.getByRole("tab", { name: "Account" }).getAttribute("aria-selected")).toBe("true");
    window.history.replaceState(null, "", "/");
  });

  test("arrow keys move between tabs, and page settings apply through update", async () => {
    vi.spyOn(api, "alerts").mockRejectedValue(new Error("not loaded in this test"));
    vi.spyOn(api, "fleet").mockRejectedValue(new Error("not loaded in this test"));
    const update = renderBoard("guest");
    await userEvent.click(screen.getByRole("tab", { name: "Account" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Notifications" }).getAttribute("aria-selected")).toBe("true");
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "This browser" }).getAttribute("aria-selected")).toBe("true");
    expect((screen.getByRole("radio", { name: "Light" }) as HTMLInputElement).checked).toBe(true);
    await userEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(update).toHaveBeenCalledWith({ theme: "dark" });
    await userEvent.click(screen.getByRole("switch", { name: "Keyboard shortcuts" }));
    expect(update).toHaveBeenCalledWith({ shortcuts: true });
  });

  test("picking a tab is a step Back can undo; arrowing past tabs is not", async () => {
    window.history.replaceState(null, "", "/settings/");
    renderBoard("member");
    const before = window.history.length;
    await userEvent.click(screen.getByRole("tab", { name: "This browser" }));
    expect(window.location.search).toBe("?tab=browser");
    expect(window.history.length).toBe(before + 1);
    await userEvent.keyboard("{ArrowRight}");
    expect(window.location.search).toBe("");
    expect(window.history.length).toBe(before + 1);
  });
});

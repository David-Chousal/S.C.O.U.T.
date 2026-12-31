import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { AlertsView, Fleet, Role, Session } from "@/lib/api/types";
import { DEFAULT_PREFERENCES } from "@/lib/preferences";
import { PreferencesContext } from "@/lib/preferences-context";
import { SessionContext } from "@/lib/session";
import { NotificationsPanel } from "./notifications-panel";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/settings/",
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

const VIEW: AlertsView = {
  enabled: true,
  team_enabled: true,
  email: "u@scout.test",
  rules: [{ id: "r1", team: false, buoy_id: 1, kind: "threshold", metric: "battery_v", op: "below", value: 3.2, remind_hours: null, enabled: true,
    description: "Battery below 3.2 V", firing: true, firing_on: [{ buoy_id: 1, since: Date.UTC(2026, 10, 6, 0, 10) }] }],
  history: [
    { id: 2, rule_id: "r1", buoy_id: 1, at: Date.UTC(2026, 10, 6, 8, 10), kind: "alert", summary: "SCOUT-01: Battery below 3.2 V · 3.1 V", status: "rate_limited", reason: "your daily cap of 10" },
    { id: 1, rule_id: "r1", buoy_id: 1, at: Date.UTC(2026, 10, 6, 0, 10), kind: "alert", summary: "SCOUT-01: Battery below 3.2 V · 3.15 V", status: "sent", reason: null },
  ],
  delivery: { paused_until: null, quiet: null, weekly_summary: false },
  caps: { person: 10, total: 30, sentToday: 10, cappedToday: 1 },
  metrics: [{ key: "temp_c", label: "Water temperature", unit: "°C" }, { key: "battery_v", label: "Battery", unit: "V" },
    { key: "internal_humidity_pct", label: "Housing humidity", unit: "%" }],
  flags: [{ key: "HUMIDITY_HIGH", label: "Housing humidity high" }, { key: "RTC_LOST", label: "Clock lost" }],
  bleachingLevels: [{ value: 1, label: "Bleaching Watch" }, { value: 2, label: "Bleaching Warning" }, { value: 3, label: "Alert Level 1" },
    { value: 4, label: "Alert Level 2" }, { value: 5, label: "Alert Level 3" }, { value: 6, label: "Alert Level 4" }, { value: 7, label: "Alert Level 5" }],
  presets: [
    { id: "battery-low", label: "Battery low", kind: "threshold", metric: "battery_v", op: "below", value: 3.2, source: "The firmware's default conserve threshold." },
    { id: "humidity-high", label: "Housing humidity high", kind: "threshold", metric: "internal_humidity_pct", op: "above", value: 70, source: "Placeholder until SCO-204." },
    { id: "water-warm", label: "Water temperature above", kind: "threshold", metric: "temp_c", op: "above", value: null, source: "The repo has no canonical temperature limit, so set your own." },
    { id: "buoy-silent", label: "Buoy silent", kind: "silence", metric: null, op: null, value: null, source: "No canonical number. Set your own." },
  ],
};

const FLEET = { buoys: [{ buoy_id: 1, label: "SCOUT-01" }, { buoy_id: 2, label: "SCOUT-02", disconnected_at: 5 }] } as unknown as Fleet;

function renderPanel(role: Role = "member", view: AlertsView = VIEW) {
  vi.spyOn(api, "alerts").mockResolvedValue(view);
  vi.spyOn(api, "fleet").mockResolvedValue(FLEET);
  const session: Session = { csrf: "t", user: { id: "u", email: "u@scout.test", name: "U", role, hasPassword: true, github: false, google: false, selfSignup: false } };
  render(
    <SessionContext value={session}>
      <PreferencesContext value={{ preferences: DEFAULT_PREFERENCES, update: vi.fn(), stored: true }}>
        <Toaster><NotificationsPanel /></Toaster>
      </PreferencesContext>
    </SessionContext>,
  );
}

const openEditor = async () => userEvent.click(await screen.findByRole("button", { name: "Add alert" }));
const dialog = () => within(screen.getByRole("dialog"));
const submit = (name = "Add alert") => userEvent.click(dialog().getByRole("button", { name }));

async function startFrom(preset: string) {
  await userEvent.click(screen.getByLabelText("Start from"));
  await userEvent.click(screen.getByRole("option", { name: preset }));
}

async function pickAction(rule: string, action: string) {
  await userEvent.click(await screen.findByRole("button", { name: `${rule} actions` }));
  await userEvent.click(screen.getByRole("menuitem", { name: action }));
}

afterEach(() => vi.restoreAllMocks());

describe("NotificationsPanel", () => {
  test("shows the master switch, the account email, the cap note and the history", async () => {
    renderPanel();
    expect(await screen.findByText("Sent to u@scout.test")).toBeDefined();
    expect((screen.getByRole("switch", { name: /Email me when/ }) as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText(/1 alert today hit a daily email cap/)).toBeDefined();
    expect(screen.getByText("Not emailed: your daily cap of 10")).toBeDefined();
    expect(screen.getByText("Emailed")).toBeDefined();
    expect(screen.getByText("Firing on SCOUT-01 since 6 Nov 2026 00:10 UTC")).toBeDefined();
    expect(screen.getByText("6 Nov 2026 08:10 UTC")).toBeDefined();
  });

  test("the master switch turns alerts off", async () => {
    const toggle = vi.spyOn(api, "setAlertsEnabled").mockResolvedValue({ enabled: false });
    renderPanel();
    await userEvent.click(await screen.findByRole("switch", { name: /Email me when/ }));
    expect(toggle).toHaveBeenCalledWith(false);
  });

  test("a preset fills in the firmware number and saves as a rule", async () => {
    const create = vi.spyOn(api, "createAlertRule").mockResolvedValue({ id: "r2" });
    renderPanel();
    await openEditor();
    await startFrom("Housing humidity high");
    expect((screen.getByLabelText("Value in %") as HTMLInputElement).value).toBe("70");
    expect(screen.getByText("Placeholder until SCO-204.")).toBeDefined();
    await submit();
    expect(create).toHaveBeenCalledWith({ buoy_id: null, remind_hours: null, kind: "threshold", metric: "internal_humidity_pct", op: "above", value: 70, team: false });
  });

  test("a preset with no canonical number leaves the value empty and says so", async () => {
    const create = vi.spyOn(api, "createAlertRule");
    renderPanel();
    await openEditor();
    await startFrom("Water temperature above");
    expect((screen.getByLabelText("Value in °C") as HTMLInputElement).value).toBe("");
    expect(screen.getByText(/no canonical temperature limit/)).toBeDefined();
    await submit();
    expect(create).not.toHaveBeenCalled();
    expect(screen.getByText("Give the value to compare against.")).toBeDefined();
  });

  test("builds a silence rule for one buoy with a reminder; disconnected buoys are not offered", async () => {
    const create = vi.spyOn(api, "createAlertRule").mockResolvedValue({ id: "r3" });
    renderPanel();
    await openEditor();
    await userEvent.click(screen.getByLabelText("Buoy"));
    expect(screen.queryByRole("option", { name: "SCOUT-02" })).toBeNull();
    await userEvent.click(screen.getByRole("option", { name: "SCOUT-01" }));
    await userEvent.click(screen.getByLabelText("Alert when"));
    await userEvent.click(screen.getByRole("option", { name: "The buoy goes quiet" }));
    await userEvent.type(screen.getByLabelText("Hours without a packet"), "18");
    await userEvent.type(screen.getByLabelText("Remind every (hours)"), "12");
    await submit();
    expect(create).toHaveBeenCalledWith({ buoy_id: 1, remind_hours: 12, kind: "silence", metric: null, op: null, value: 18, team: false });
  });

  test("builds a flag rule", async () => {
    const create = vi.spyOn(api, "createAlertRule").mockResolvedValue({ id: "r4" });
    renderPanel();
    await openEditor();
    await userEvent.click(screen.getByLabelText("Alert when"));
    await userEvent.click(screen.getByRole("option", { name: "A firmware flag appears" }));
    await userEvent.click(screen.getByLabelText("Flag"));
    await userEvent.click(screen.getByRole("option", { name: "Clock lost · RTC_LOST" }));
    await submit();
    expect(create).toHaveBeenCalledWith({ buoy_id: null, remind_hours: null, kind: "flag", metric: "RTC_LOST", op: null, value: null, team: false });
  });

  test("builds a bleaching rule at a CRW alert level, starting from Alert Level 1", async () => {
    const create = vi.spyOn(api, "createAlertRule").mockResolvedValue({ id: "r5" });
    renderPanel();
    await openEditor();
    await userEvent.click(screen.getByLabelText("Alert when"));
    await userEvent.click(screen.getByRole("option", { name: "Heat stress reaches a bleaching alert level" }));
    expect(screen.getByLabelText("Bleaching alert level").textContent).toContain("Alert Level 1");
    await userEvent.click(screen.getByLabelText("Bleaching alert level"));
    await userEvent.click(screen.getByRole("option", { name: "Alert Level 2" }));
    await submit();
    expect(create).toHaveBeenCalledWith({ buoy_id: null, remind_hours: null, kind: "bleaching", metric: null, op: null, value: 4, team: false });
  });

  test("an alert is switched off in place", async () => {
    const update = vi.spyOn(api, "updateAlertRule").mockResolvedValue({ ok: true });
    renderPanel();
    await userEvent.click(await screen.findByRole("switch", { name: "Battery below 3.2 V: on" }));
    expect(update).toHaveBeenCalledWith("r1", { enabled: false });
  });

  test("Edit opens the alert in a dialog, filled in, with no presets", async () => {
    const update = vi.spyOn(api, "updateAlertRule").mockResolvedValue({ ok: true });
    renderPanel();
    await pickAction("Battery below 3.2 V", "Edit");
    expect(screen.getByRole("dialog", { name: "Edit alert" })).toBeDefined();
    expect(screen.queryByLabelText("Start from")).toBeNull();
    const value = screen.getByLabelText("Value in V");
    await userEvent.clear(value);
    await userEvent.type(value, "3.1");
    await submit("Save changes");
    expect(update).toHaveBeenLastCalledWith("r1", { buoy_id: 1, remind_hours: null, kind: "threshold", metric: "battery_v", op: "below", value: 3.1 });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("editing an alert on a disconnected buoy still names that buoy", async () => {
    renderPanel("member", { ...VIEW, rules: [{ ...VIEW.rules[0], buoy_id: 2, firing: false, firing_on: [] }] });
    await pickAction("Battery below 3.2 V", "Edit");
    expect(screen.getByLabelText("Buoy").textContent).toBe("SCOUT-02 (disconnected)");
  });

  test("a refused save keeps the dialog open and says why", async () => {
    vi.spyOn(api, "createAlertRule").mockRejectedValue(new Error("You can have at most 20 alerts."));
    renderPanel();
    await openEditor();
    await startFrom("Battery low");
    await submit();
    expect(dialog().getByText("You can have at most 20 alerts.")).toBeDefined();
  });

  test("Delete asks first, and Cancel keeps the alert", async () => {
    const remove = vi.spyOn(api, "deleteAlertRule").mockResolvedValue({ ok: true });
    renderPanel();
    await pickAction("Battery below 3.2 V", "Delete");
    await userEvent.click(dialog().getByRole("button", { name: "Cancel" }));
    expect(remove).not.toHaveBeenCalled();
    await pickAction("Battery below 3.2 V", "Delete");
    await userEvent.click(dialog().getByRole("button", { name: "Delete alert" }));
    expect(remove).toHaveBeenCalledWith("r1");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("a provider's error code is put in words", async () => {
    renderPanel("member", { ...VIEW, history: [{ ...VIEW.history[1], status: "failed", reason: "resend_500_error" }] });
    expect(await screen.findByText("Not emailed: the email service refused it")).toBeDefined();
    expect(screen.queryByText(/resend_500/)).toBeNull();
  });

  test("shows ten recent alerts, then all of them on request", async () => {
    renderPanel("member", { ...VIEW, history: Array.from({ length: 12 }, (_, i) => ({ ...VIEW.history[1], id: i + 1 })) });
    const list = await screen.findByRole("list", { name: "Recent alerts" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(10);
    await userEvent.click(screen.getByRole("button", { name: "Show all 12" }));
    expect(within(list).getAllByRole("listitem")).toHaveLength(12);
  });

  test("Send test email sends to the account and says so", async () => {
    const send = vi.spyOn(api, "testAlert").mockResolvedValue({ delivery: "sent" });
    renderPanel();
    await userEvent.click(await screen.findByRole("button", { name: "Send test email" }));
    expect(send).toHaveBeenCalled();
    expect(await screen.findByText("Test email sent")).toBeDefined();
  });

  const TEAM_VIEW: AlertsView = { ...VIEW, rules: [...VIEW.rules, { ...VIEW.rules[0], id: "t1", team: true, description: "Quiet for 18 h", firing: false, firing_on: [] }] };

  test("a member sees the team's alerts but cannot change them, and can stop getting them", async () => {
    const stop = vi.spyOn(api, "setTeamAlerts").mockResolvedValue({ enabled: false });
    renderPanel("member", TEAM_VIEW);
    const team = within(await screen.findByRole("list", { name: "Team alerts" }));
    expect(team.getByText("Quiet for 18 h")).toBeDefined();
    expect(team.queryByRole("switch")).toBeNull();
    expect(screen.queryByRole("button", { name: "Add team alert" })).toBeNull();
    expect(within(screen.getByRole("list", { name: "Your alerts" })).queryByText("Quiet for 18 h")).toBeNull();
    await userEvent.click(screen.getByRole("switch", { name: /Email me team alerts/ }));
    expect(stop).toHaveBeenCalledWith(false);
  });

  test("an admin adds an alert for the whole team, told who it emails", async () => {
    const create = vi.spyOn(api, "createAlertRule").mockResolvedValue({ id: "t2" });
    renderPanel("admin");
    await userEvent.click(await screen.findByRole("button", { name: "Add team alert" }));
    expect(dialog().getByText(/Emails every member and admin/)).toBeDefined();
    await startFrom("Battery low");
    await submit("Add team alert");
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ team: true, metric: "battery_v" }));
  });

  test("a guest is told what alerts do and who to ask, with no form they cannot use (audit 2, P2-43)", async () => {
    renderPanel("guest", { ...VIEW, enabled: false, rules: [], history: [], caps: { ...VIEW.caps, cappedToday: 0 } });
    expect(await screen.findByText(/Email alerts are for team members/)).toBeDefined();
    expect(screen.getByText(/a buoy goes silent/)).toBeDefined();
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.queryByRole("button", { name: "Add alert" })).toBeNull();
  });
});

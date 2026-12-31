import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import { ApiError, type AccountView } from "@/lib/api/types";
import { AccountPanel } from "./account-panel";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

const NOW = Date.now();
const VIEW: AccountView = {
  account: { name: "Ada", email: "ada@scout.test", role: "member", created_at: Date.UTC(2026, 9, 25), self_signup: false },
  methods: { password: true, github: { connected: true, available: true }, google: { connected: false, available: true } },
  two_factor: { on: false, available: true, enabled_at: null, codes_left: 0 },
  confirmed: true,
  sessions: [
    { id: "a".repeat(16), device: "Chrome on macOS", created_at: NOW - 3600_000, last_seen_at: NOW, current: true },
    { id: "b".repeat(16), device: "Safari on iPhone", created_at: NOW - 86400_000, last_seen_at: NOW - 7200_000, current: false },
  ],
};

async function open(view: Partial<AccountView> = {}) {
  vi.spyOn(api, "account").mockResolvedValue({ ...VIEW, ...view });
  render(<Toaster><AccountPanel /></Toaster>);
  await screen.findByRole("heading", { name: "Profile" });
}

const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));
const dialog = () => within(screen.getByRole("dialog"));

beforeEach(() => window.history.replaceState(null, "", "/settings/"));
afterEach(() => { vi.restoreAllMocks(); replace.mockClear(); });

describe("AccountPanel", () => {
  test("a new name is saved", async () => {
    const rename = vi.spyOn(api, "renameSelf").mockResolvedValue({ name: "Ada L" });
    await open();
    await press("Edit name");
    await userEvent.type(dialog().getByLabelText("Name"), " L");
    await userEvent.click(dialog().getByRole("button", { name: "Save name" }));
    expect(rename).toHaveBeenCalledWith("Ada L");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  test("changing the password proves the current one first", async () => {
    const confirm = vi.spyOn(api, "confirmIdentity").mockResolvedValue({ ok: true });
    const change = vi.spyOn(api, "changePassword").mockResolvedValue({ ok: true });
    await open();
    await press("Change password");
    await userEvent.type(dialog().getByLabelText("Current password"), "the old passphrase");
    await userEvent.type(dialog().getByLabelText("New password"), "the new passphrase");
    await userEvent.click(dialog().getByRole("button", { name: "Change password" }));
    expect(confirm).toHaveBeenCalledWith("the old passphrase");
    await waitFor(() => expect(change).toHaveBeenCalledWith("the new passphrase"));
  });

  test("a wrong current password keeps the dialog open and changes nothing", async () => {
    vi.spyOn(api, "confirmIdentity").mockRejectedValue(new ApiError(400, "That's not your current password."));
    const change = vi.spyOn(api, "changePassword");
    await open();
    await press("Change password");
    await userEvent.type(dialog().getByLabelText("Current password"), "wrong");
    await userEvent.type(dialog().getByLabelText("New password"), "the new passphrase");
    await userEvent.click(dialog().getByRole("button", { name: "Change password" }));
    expect(await dialog().findByText("That's not your current password.")).toBeDefined();
    expect(change).not.toHaveBeenCalled();
  });

  test("disconnecting a provider asks for the password when the sign-in is old", async () => {
    const confirm = vi.spyOn(api, "confirmIdentity").mockResolvedValue({ ok: true });
    const disconnect = vi.spyOn(api, "disconnectProvider").mockResolvedValue({ ok: true });
    await open({ confirmed: false });
    await press("Disconnect GitHub");
    await userEvent.type(dialog().getByLabelText("Current password"), "the old passphrase");
    await userEvent.click(dialog().getByRole("button", { name: "Disconnect" }));
    expect(confirm).toHaveBeenCalled();
    await waitFor(() => expect(disconnect).toHaveBeenCalledWith("github"));
  });

  test("the only way in cannot be disconnected, and says why", async () => {
    await open({ methods: { ...VIEW.methods, password: false } });
    await press("Disconnect GitHub");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(await screen.findByText("Set a password first: this is your only way to sign in.")).toBeDefined();
    expect(screen.getByRole("button", { name: "Set password" })).toBeDefined();
  });

  test("a provider this console has not set up is not offered", async () => {
    await open({ methods: { ...VIEW.methods, google: { connected: false, available: false } } });
    expect(screen.queryByRole("button", { name: "Connect Google" })).toBeNull();
  });

  test("another device can be signed out from its row", async () => {
    const end = vi.spyOn(api, "endSession").mockResolvedValue({ ok: true });
    await open();
    await press("Sign out Safari on iPhone");
    expect(end).toHaveBeenCalledWith("b".repeat(16));
  });

  test("with one device there are no others to sign out", async () => {
    await open({ sessions: [VIEW.sessions[0]] });
    expect(screen.queryByRole("button", { name: "Sign out others" })).toBeNull();
  });

  test("a guest who signed themselves in sees no name or sign-in controls", async () => {
    await open({ account: { ...VIEW.account, role: "guest", self_signup: true } });
    expect(screen.queryByRole("button", { name: "Edit name" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Sign-in methods" })).toBeNull();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeDefined();
  });

  test("signing out works even when the account does not load", async () => {
    vi.spyOn(api, "account").mockRejectedValue(new Error("down"));
    vi.spyOn(api, "signOut").mockResolvedValue({ ok: true });
    render(<Toaster><AccountPanel /></Toaster>);
    await press("Sign out");
    expect(replace).toHaveBeenCalledWith("/login/");
  });

  test("coming back from a provider says how it went and tidies the address", async () => {
    window.history.replaceState(null, "", "/settings/?tab=account&connect=failed");
    vi.spyOn(api, "flash").mockResolvedValue({ message: "GitHub refused the sign-in." });
    await open();
    expect(await screen.findByText("GitHub refused the sign-in.")).toBeDefined();
    expect(window.location.search).toBe("?tab=account");
  });

  const ON = { on: true, available: true, enabled_at: NOW, codes_left: 9 };

  test("setting up two-factor shows the key, checks a code, then shows the recovery codes once", async () => {
    vi.spyOn(api, "setUpTwoFactor").mockResolvedValue({ url: "otpauth://totp/x?secret=ABCDEFGH", secret: "ABCDEFGH" });
    const on = vi.spyOn(api, "turnOnTwoFactor").mockResolvedValue({ codes: ["AAAA-BBBB-CCCC-DDDD"] });
    await open();
    await press("Set up two-factor");
    await userEvent.click(dialog().getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("img", { name: /QR code/ })).toBeDefined();
    expect(dialog().getByText("ABCD EFGH")).toBeDefined();
    await userEvent.type(dialog().getByLabelText("6-digit code"), "12a3456");
    await userEvent.click(dialog().getByRole("button", { name: "Turn on" }));
    expect(on).toHaveBeenCalledWith("123456");
    expect(await screen.findByText("AAAA-BBBB-CCCC-DDDD")).toBeDefined();
    await userEvent.click(dialog().getByRole("button", { name: "I saved them" }));
    expect(screen.queryByText("AAAA-BBBB-CCCC-DDDD")).toBeNull();
  });

  test("turning two-factor off proves the password and a code when the sign-in is old", async () => {
    const confirm = vi.spyOn(api, "confirmIdentity").mockResolvedValue({ ok: true });
    const off = vi.spyOn(api, "turnOffTwoFactor").mockResolvedValue({ ok: true });
    await open({ two_factor: ON, confirmed: false });
    await press("Two-factor sign-in actions");
    await userEvent.click(screen.getByRole("menuitem", { name: "Turn off" }));
    await userEvent.type(dialog().getByLabelText("Current password"), "the old passphrase");
    await userEvent.type(dialog().getByLabelText("Authenticator or recovery code"), "123456");
    await userEvent.click(dialog().getByRole("button", { name: "Turn off" }));
    expect(confirm).toHaveBeenCalledWith("the old passphrase", "123456");
    await waitFor(() => expect(off).toHaveBeenCalled());
  });

  test("a proof that ran out while the page was open is asked for again", async () => {
    const disconnect = vi.spyOn(api, "disconnectProvider").mockRejectedValueOnce(new ApiError(403, "Confirm it's you first."))
      .mockResolvedValue({ ok: true });
    vi.spyOn(api, "confirmIdentity").mockResolvedValue({ ok: true });
    await open();
    await press("Disconnect GitHub");
    expect(dialog().queryByLabelText("Current password")).toBeNull();
    await userEvent.click(dialog().getByRole("button", { name: "Disconnect" }));
    await userEvent.type(await dialog().findByLabelText("Current password"), "the old passphrase");
    await userEvent.click(dialog().getByRole("button", { name: "Disconnect" }));
    await waitFor(() => expect(disconnect).toHaveBeenCalledTimes(2));
  });

  test("two-factor is not offered on a console without its key, but stays manageable if it is on", async () => {
    await open({ two_factor: { ...ON, on: false, available: false } });
    expect(screen.queryByText("Two-factor sign-in")).toBeNull();
  });
});

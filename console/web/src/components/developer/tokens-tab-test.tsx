import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { Role, Session, TokenList } from "@/lib/api/types";
import { DEFAULT_PREFERENCES } from "@/lib/preferences";
import { PreferencesContext } from "@/lib/preferences-context";
import { SessionContext } from "@/lib/session";
import { TokensTab } from "./tokens-tab";

const LIST: TokenList = {
  tokens: [{ id: "t1", name: "notebook", scopes: "read:telemetry", created_at: 0, expires_at: Date.now() + 86400000, last_used_at: null, revoked_at: null }],
  scopes: ["read:telemetry", "write:settings"],
  expiryDays: [7, 30, 90, 365, 0],
};

function renderTab(role: Role, list: TokenList = LIST) {
  vi.spyOn(api, "tokens").mockResolvedValue(list);
  const session: Session = { csrf: "t", user: { id: "u", email: "u@scout.test", name: "U", role, hasPassword: true, github: false, google: false, selfSignup: false } };
  render(
    <SessionContext value={session}>
      <PreferencesContext value={{ preferences: DEFAULT_PREFERENCES, update: vi.fn(), stored: true }}>
        <Toaster><TokensTab /></Toaster>
      </PreferencesContext>
    </SessionContext>,
  );
}

const token = (change: Partial<TokenList["tokens"][number]>) => ({ ...LIST.tokens[0], ...change });
const openMenu = async (item: string) => {
  await userEvent.click(await screen.findByRole("button", { name: "Actions for notebook" }));
  await userEvent.click(screen.getByRole("menuitem", { name: item }));
};

afterEach(() => vi.restoreAllMocks());

describe("TokensTab", () => {
  test("lists a token by what it can do", async () => {
    renderTab("member");
    const row = await screen.findByRole("row", { name: /notebook/ });
    expect(row.textContent).toContain("Read data");
    expect(within(row).getByText("In 1 day")).toBeDefined();
  });

  test("a new token reads by default, and its secret is shown once with a copy key", async () => {
    vi.spyOn(api, "createToken").mockResolvedValue({ token: "sct_secret_value_123456789012345", id: "t2" });
    renderTab("member");
    await userEvent.click(await screen.findByRole("button", { name: "New token" }));
    await userEvent.type(screen.getByLabelText("Token name"), "laptop");
    await userEvent.click(screen.getByRole("button", { name: "Create token" }));
    expect(api.createToken).toHaveBeenCalledWith("laptop", ["read:telemetry"], 30);
    const dialog = await screen.findByRole("dialog", { name: "Token for laptop" });
    expect(within(dialog).getByText("sct_secret_value_123456789012345")).toBeDefined();
    expect(within(dialog).getByRole("button", { name: "Copy the token" })).toBeDefined();
    await userEvent.click(within(dialog).getByRole("button", { name: "Done" }));
    expect(screen.queryByText("sct_secret_value_123456789012345")).toBeNull();
  });

  test("only the scopes the role can use are offered, in plain words", async () => {
    renderTab("member");
    await userEvent.click(await screen.findByRole("button", { name: "New token" }));
    expect(screen.getByRole("checkbox", { name: /Change buoy settings/ })).toBeDefined();
    expect(screen.queryByRole("checkbox", { name: /Send firmware/ })).toBeNull();
  });

  test("a token can be made to never expire; Escape in the dropdown closes only the list", async () => {
    vi.spyOn(api, "createToken").mockResolvedValue({ token: "sct_secret_value_123456789012345", id: "t2" });
    renderTab("member");
    await userEvent.click(await screen.findByRole("button", { name: "New token" }));
    await userEvent.type(screen.getByLabelText("Token name"), "station");
    await userEvent.click(screen.getByLabelText("Expires after"));
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("dialog", { name: "New API token" })).toBeDefined();
    await userEvent.click(screen.getByLabelText("Expires after"));
    await userEvent.click(screen.getByRole("option", { name: "Never" }));
    await userEvent.click(screen.getByRole("button", { name: "Create token" }));
    expect(api.createToken).toHaveBeenCalledWith("station", ["read:telemetry"], 0);
  });

  test("a refused token keeps the form and says why", async () => {
    vi.spyOn(api, "createToken").mockRejectedValue(new Error("Your role cannot use one of those scopes."));
    renderTab("member");
    await userEvent.click(await screen.findByRole("button", { name: "New token" }));
    await userEvent.type(screen.getByLabelText("Token name"), "x");
    await userEvent.click(screen.getByRole("button", { name: "Create token" }));
    expect(await screen.findByText(/Your role cannot use/)).toBeDefined();
    expect((screen.getByLabelText("Token name") as HTMLInputElement).value).toBe("x");
  });

  test("Replace asks first, then shows the new secret", async () => {
    vi.spyOn(api, "replaceToken").mockResolvedValue({ token: "sct_replaced_value_1234567890123", id: "t2", name: "notebook" });
    renderTab("member");
    await openMenu("Replace");
    expect(api.replaceToken).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Replace token" }));
    expect(api.replaceToken).toHaveBeenCalledWith("t1");
    expect(await screen.findByText("sct_replaced_value_1234567890123")).toBeDefined();
  });

  test("Revoke asks first", async () => {
    vi.spyOn(api, "revokeToken").mockResolvedValue({ ok: true });
    renderTab("member");
    await openMenu("Revoke");
    await userEvent.click(screen.getByRole("button", { name: "Revoke token" }));
    expect(api.revokeToken).toHaveBeenCalledWith("t1");
  });

  test("revoked tokens are hidden until All is chosen; expired ones stay", async () => {
    renderTab("member", { ...LIST, tokens: [token({ id: "a", name: "old", revoked_at: 1 }), token({ id: "b", name: "lapsed", expires_at: 1 })] });
    expect(await screen.findByText("Expired")).toBeDefined();
    expect(screen.queryByText("old")).toBeNull();
    await userEvent.click(screen.getByRole("radio", { name: "All" }));
    expect(screen.getByText("Revoked")).toBeDefined();
  });

  test("a guest sees New token locked", async () => {
    renderTab("guest");
    expect((await screen.findByRole("button", { name: "New token" })).hasAttribute("data-locked")).toBe(true);
  });
});

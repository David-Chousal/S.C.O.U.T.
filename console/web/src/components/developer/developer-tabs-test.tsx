import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { Fleet, Session } from "@/lib/api/types";
import { DEFAULT_PREFERENCES } from "@/lib/preferences";
import { PreferencesContext } from "@/lib/preferences-context";
import { SessionContext } from "@/lib/session";
import { DeveloperTabs } from "./developer-tabs";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search), useRouter: () => ({ replace }) }));

function renderTabs(role: Session["user"]["role"] = "member") {
  vi.spyOn(api, "tokens").mockResolvedValue({ tokens: [], scopes: ["read:telemetry"], expiryDays: [30, 0] });
  vi.spyOn(api, "fleet").mockResolvedValue({ buoys: [{ buoy_id: 1, label: "Reef north" }] } as unknown as Fleet);
  vi.spyOn(api, "storage").mockResolvedValue({
    usage: { month: "2026-11", writes: 6, reads: 0, storedBytes: 1200, objects: 1 },
    budget: { writesPerMonth: 100000, readsPerMonth: 1000000, storedBytes: 2000000000, maxObjectBytes: 25000000 },
    lastBackup: null, bound: true,
  });
  const session: Session = { csrf: "t", user: { id: "u", email: "u@scout.test", name: "U", role, hasPassword: true, github: false, google: false, selfSignup: false } };
  render(
    <SessionContext value={session}>
      <PreferencesContext value={{ preferences: DEFAULT_PREFERENCES, update: vi.fn(), stored: true }}>
        <Toaster><DeveloperTabs /></Toaster>
      </PreferencesContext>
    </SessionContext>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

describe("DeveloperTabs", () => {
  test("opens on Start, which leads to Tokens", async () => {
    renderTabs();
    expect(screen.getByRole("tab", { name: "Start" }).getAttribute("aria-selected")).toBe("true");
    await userEvent.click(await screen.findByRole("button", { name: "Make one in Tokens" }));
    expect(screen.getByRole("tab", { name: "Tokens" }).getAttribute("aria-selected")).toBe("true");
    expect(window.location.search).toBe("?tab=tokens");
  });

  test("admins get a System tab, and the old ?tab=storage link opens it", async () => {
    window.history.replaceState(null, "", "/developer/?tab=storage");
    renderTabs("admin");
    expect(screen.getByRole("tab", { name: "System" }).getAttribute("aria-selected")).toBe("true");
    expect(await screen.findByRole("heading", { name: "File storage" })).toBeDefined();
  });

  test("a member has no System tab, and its link falls back to Start", () => {
    window.history.replaceState(null, "", "/developer/?tab=system");
    renderTabs("member");
    expect(screen.queryByRole("tab", { name: "System" })).toBeNull();
    expect(screen.getByRole("tab", { name: "Start" }).getAttribute("aria-selected")).toBe("true");
  });

  test("the audit log moved to Activity: ?tab=audit is sent there", () => {
    window.history.replaceState(null, "", "/developer/?tab=audit");
    renderTabs();
    expect(replace).toHaveBeenCalledWith("/activity/");
  });
});

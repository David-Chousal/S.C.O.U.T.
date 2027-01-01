import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { api } from "@/lib/api/client";
import { DEFAULT_PREFERENCES } from "@/lib/preferences";
import { PreferencesContext } from "@/lib/preferences-context";
import { initials } from "./account-menu";
import { TopBar } from "./top-bar";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ usePathname: () => "/team/", useRouter: () => ({ replace }) }));

const user = { id: "u1", name: "David Chousal", email: "david@scout.test", role: "guest" as const, hasPassword: true, github: false, google: false, selfSignup: false };

function renderBar(update = vi.fn()) {
  render(
    <PreferencesContext value={{ preferences: DEFAULT_PREFERENCES, update, stored: true }}>
      <TopBar user={user} />
    </PreferencesContext>,
  );
  return update;
}

afterEach(() => vi.restoreAllMocks());

describe("TopBar", () => {
  test("holds the mark and the account, but no page title; Fred opens from the menu", () => {
    renderBar();
    expect(screen.getByRole("link", { name: /S\.C\.O\.U\.T\. Console/ }).getAttribute("href")).toMatch(/^\/dashboard\/?$/);
    expect(screen.getByRole("button", { name: "Account: David Chousal" })).toBeDefined();
    expect(screen.queryByRole("button", { name: /Ask Fred/ })).toBeNull();
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  });

  test("the account menu shows the email, links to account and browser settings, and signs out", async () => {
    vi.spyOn(api, "signOut").mockResolvedValue({ ok: true });
    renderBar();
    await userEvent.click(screen.getByRole("button", { name: "Account: David Chousal" }));
    const menu = screen.getByRole("menu", { name: "Account" });
    expect(menu.parentElement?.textContent).toContain("david@scout.test");
    expect(menu.parentElement?.textContent).toContain("Guest · view only");
    expect(screen.getByRole("menuitem", { name: /Account settings/ }).getAttribute("href")).toMatch(/\?tab=account$/);
    expect(screen.getByRole("menuitem", { name: /Browser settings/ }).getAttribute("href")).toMatch(/\?tab=browser$/);
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: /Account settings/ }));
    await userEvent.click(screen.getByRole("menuitem", { name: /Sign out/ }));
    expect(api.signOut).toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith("/login/");
  });

  test("Theme opens a submenu with the current theme checked; picking one sets the preference", async () => {
    const update = renderBar();
    await userEvent.click(screen.getByRole("button", { name: "Account: David Chousal" }));
    await userEvent.click(screen.getByRole("menuitem", { name: /Theme/ }));
    const theme = screen.getByRole("menu", { name: "Theme" });
    expect(screen.getByRole("menuitemradio", { name: "Light" }).getAttribute("aria-checked")).toBe("true");
    expect(theme.textContent).toContain("System");
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Dark" }));
    expect(update).toHaveBeenCalledWith({ theme: "dark" });
  });

  test("hovering Theme opens it; its choices keep it open, and moving to another row closes it", async () => {
    const mouse = userEvent.setup();
    renderBar();
    await mouse.click(screen.getByRole("button", { name: "Account: David Chousal" }));
    await mouse.hover(screen.getByRole("menuitem", { name: /Theme/ }));
    await mouse.hover(screen.getByRole("menuitemradio", { name: "Dark" }));
    await new Promise((done) => setTimeout(done, 250));
    expect(screen.getByRole("menu", { name: "Theme" })).toBeDefined();
    await mouse.hover(screen.getByRole("menuitem", { name: /Account settings/ }));
    await waitFor(() => expect(screen.queryByRole("menu", { name: "Theme" })).toBeNull());
    expect(screen.getByRole("menu", { name: "Account" })).toBeDefined();
  });

  test("moving from Theme to Time zone swaps them, and leaving the menu closes the open one", async () => {
    const mouse = userEvent.setup();
    renderBar();
    await mouse.click(screen.getByRole("button", { name: "Account: David Chousal" }));
    await mouse.hover(screen.getByRole("menuitem", { name: /Theme/ }));
    await mouse.hover(screen.getByRole("menuitem", { name: /Time zone/ }));
    await new Promise((done) => setTimeout(done, 250));
    expect(screen.queryByRole("menu", { name: "Theme" })).toBeNull();
    expect(screen.getByRole("menu", { name: "Time zone" })).toBeDefined();
    await mouse.unhover(screen.getByRole("menuitem", { name: /Time zone/ }));
    await waitFor(() => expect(screen.queryByRole("menu", { name: "Time zone" })).toBeNull());
  });

  test("one submenu glides into the other instead of fading, and does not on a first open", async () => {
    const animate = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "animate", { value: animate, configurable: true });
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    try {
      const mouse = userEvent.setup();
      renderBar();
      await mouse.click(screen.getByRole("button", { name: "Account: David Chousal" }));
      await mouse.hover(screen.getByRole("menuitem", { name: /Theme/ }));
      expect(animate).not.toHaveBeenCalled();
      await mouse.hover(screen.getByRole("menuitem", { name: /Time zone/ }));
      expect(animate.mock.instances[0]).toBe(screen.getByRole("menu", { name: "Time zone" }));
      expect(animate).toHaveBeenCalledTimes(3); // the box and its two choices
    } finally {
      Reflect.deleteProperty(HTMLElement.prototype, "animate");
      vi.unstubAllGlobals();
    }
  });

  test("→ opens Time zone on its checked choice; Escape closes the submenu first, then the menu", async () => {
    const update = renderBar();
    await userEvent.click(screen.getByRole("button", { name: "Account: David Chousal" }));
    screen.getByRole("menuitem", { name: /Time zone/ }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("menuitemradio", { name: "UTC" }));
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(update).toHaveBeenCalledWith({ time: "local" });
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu", { name: "Time zone" })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: /Time zone/ }));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu", { name: "Account" })).toBeNull();
  });

  test("arrow keys move through the menu and wrap", async () => {
    renderBar();
    await userEvent.click(screen.getByRole("button", { name: "Account: David Chousal" }));
    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: /Sign out/ }));
  });

  test("Escape closes the account menu", async () => {
    renderBar();
    await userEvent.click(screen.getByRole("button", { name: "Account: David Chousal" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu", { name: "Account" })).toBeNull();
  });
});

describe("TopBar notes and layout", () => {
  test("a guest sees one view-only pill that says what it means, on every page", () => {
    render(<TopBar user={user} onToggleFred={vi.fn()} />);
    const pill = screen.getByText("Guest · view only");
    expect(pill.closest("[title]")?.getAttribute("title")).toContain("Guests can look but not change anything");
  });

  test("members and admins see no pill", () => {
    render(<TopBar user={{ ...user, role: "member" }} onToggleFred={vi.fn()} />);
    expect(screen.queryByText("Guest · view only")).toBeNull();
  });

  test("with the menu as an icon rail, the account moves to the right end", () => {
    const { container } = render(<TopBar user={user} onToggleFred={vi.fn()} railMenu />);
    expect(container.querySelector(".sc-top__end .sc-top__account")).not.toBeNull();
    expect(container.querySelector(".sc-top__brand .sc-top__account")).toBeNull();
    expect(screen.getAllByRole("button", { name: "Account: David Chousal" })).toHaveLength(1);
  });

  test("with the menu open, the right-end account is out of reach of the keyboard and screen readers", () => {
    const { container } = render(<TopBar user={user} onToggleFred={vi.fn()} />);
    expect(container.querySelector(".sc-top__end .sc-top__account")?.closest("[inert]")).not.toBeNull();
    expect(screen.getAllByRole("button", { name: "Account: David Chousal" })).toHaveLength(1);
  });

  test("Ask Fred keeps its label when the menu folds", () => {
    const { rerender } = render(<TopBar user={user} onToggleFred={vi.fn()} />);
    const before = screen.getByRole("button", { name: "Ask Fred" }).className;
    rerender(<TopBar user={user} onToggleFred={vi.fn()} railMenu />);
    expect(screen.getByRole("button", { name: "Ask Fred" }).className).toBe(before);
  });
});

describe("initials", () => {
  test("come from the name, else the email", () => {
    expect(initials({ name: "Isabella Rodriguez", email: "" })).toBe("IR");
    expect(initials({ name: "", email: "john.ryan@scout.test" })).toBe("JR");
    expect(initials({ name: "David", email: "" })).toBe("DA");
  });
});

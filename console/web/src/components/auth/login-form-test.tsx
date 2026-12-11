import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { api } from "@/lib/api/client";
import { LoginForm } from "./login-form";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }), useSearchParams: () => null }));

function renderForm() {
  vi.spyOn(api, "providers").mockResolvedValue({ github: false, google: false });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: () => Promise.resolve({ message: null }) }));
  return render(<LoginForm />);
}

/** The pane (team, guest or forgot) that holds this element. */
const paneOf = (element: HTMLElement) => element.closest<HTMLElement>("[data-pane]")!;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  replace.mockReset();
});

describe("LoginForm", () => {
  test("opens on the team's sign-in, with the guest view present but inert", () => {
    renderForm();
    expect(screen.getByRole("heading", { level: 1, name: "Sign in" })).toBeDefined();
    const guest = paneOf(screen.getByLabelText("Name"));
    expect(guest.hasAttribute("inert")).toBe(true);
    expect(screen.queryByRole("heading", { name: "Look round as a guest" })).toBeNull();
  });

  test("turns the whole card into the guest sign-in in place, and moves focus to its first field", async () => {
    const { container } = renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Sign in as guest" }));
    const card = container.querySelector(".sc-auth-card")!;
    expect(card.getAttribute("data-view")).toBe("guest");
    expect(screen.getByRole("heading", { level: 1, name: "Look round as a guest" })).toBeDefined();
    expect(paneOf(screen.getByLabelText("Password")).hasAttribute("inert")).toBe(true);
    expect(paneOf(screen.getByLabelText("Name")).hasAttribute("inert")).toBe(false);
    expect(document.activeElement).toBe(screen.getByLabelText("Name"));
    // Nothing opens below the card: it holds exactly the three panes, one in view.
    expect(card.querySelectorAll("[data-pane]")).toHaveLength(3);
  });

  test("Back to sign in returns to the team's form and to the key that left it", async () => {
    renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Sign in as guest" }));
    await userEvent.click(screen.getByRole("button", { name: "Back to sign in" }));
    expect(screen.getByRole("heading", { level: 1, name: "Sign in" })).toBeDefined();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Sign in as guest" }));
  });

  test("Forgot your password? turns the card to the reset request in place, and back", async () => {
    const { container } = renderForm();
    document.title = "Sign in · S.C.O.U.T. Console";
    const link = screen.getByRole("link", { name: "Forgot your password?" });
    // Still a real link, so opening it in a new tab reaches /reset/.
    expect(link.getAttribute("href")).toBe("/reset/");
    await userEvent.click(link);
    expect(container.querySelector(".sc-auth-card")!.getAttribute("data-view")).toBe("forgot");
    expect(screen.getByRole("heading", { level: 1, name: "Reset your password" })).toBeDefined();
    const resetEmail = container.querySelector<HTMLInputElement>("[name=reset-email]")!;
    expect(paneOf(resetEmail).hasAttribute("inert")).toBe(false);
    expect(paneOf(screen.getByLabelText("Password")).hasAttribute("inert")).toBe(true);
    expect(document.activeElement).toBe(resetEmail);
    // The reset face inside the card does not rename the sign-in tab.
    expect(document.title).toBe("Sign in · S.C.O.U.T. Console");
    await userEvent.click(screen.getByRole("button", { name: "Back to sign in" }));
    expect(screen.getByRole("heading", { level: 1, name: "Sign in" })).toBeDefined();
    expect(document.activeElement).toBe(link);
  });

  test("Escape in the reset view goes back too", async () => {
    renderForm();
    await userEvent.click(screen.getByRole("link", { name: "Forgot your password?" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("heading", { level: 1, name: "Sign in" })).toBeDefined();
  });

  test("Escape in the guest view goes back too", async () => {
    renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Sign in as guest" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("heading", { level: 1, name: "Sign in" })).toBeDefined();
  });

  test("signs the team in with a trimmed email and opens the Dashboard", async () => {
    const signIn = vi.spyOn(api, "signIn").mockResolvedValue({ ok: true });
    renderForm();
    await userEvent.type(screen.getByLabelText("Email", { selector: "[name=email]" }), " isa@scu.test ");
    await userEvent.type(screen.getByLabelText("Password"), "tide-pool");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(signIn).toHaveBeenCalledWith("isa@scu.test", "tide-pool");
    expect(replace).toHaveBeenCalledWith("/dashboard/");
  });
});

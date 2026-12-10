import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { api } from "@/lib/api/client";
import { GuestSignIn } from "./guest-sign-in";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

afterEach(() => {
  vi.restoreAllMocks();
  replace.mockReset();
});

describe("GuestSignIn", () => {
  test("asks only for a name and an email", () => {
    render(<GuestSignIn onBack={() => undefined} />);
    expect(screen.getByLabelText("Name")).toBeDefined();
    expect(screen.getByLabelText("Email")).toBeDefined();
    expect(screen.queryByLabelText(/password/i)).toBeNull();
  });

  test("signs in as a guest and opens the Dashboard", async () => {
    const guest = vi.spyOn(api, "guestSignIn").mockResolvedValue({ ok: true });
    render(<GuestSignIn onBack={() => undefined} />);
    await userEvent.type(screen.getByLabelText("Name"), "Shoba");
    await userEvent.type(screen.getByLabelText("Email"), "shoba@scu.test");
    await userEvent.click(screen.getByRole("button", { name: /Continue as guest/ }));
    expect(guest).toHaveBeenCalledWith("Shoba", "shoba@scu.test");
    expect(replace).toHaveBeenCalledWith("/dashboard/");
  });

  test("shows the server's reason when it refuses", async () => {
    vi.spyOn(api, "guestSignIn").mockRejectedValue(new Error("This email already has an account. Sign in with it instead."));
    render(<GuestSignIn onBack={() => undefined} />);
    await userEvent.type(screen.getByLabelText("Name"), "X");
    await userEvent.type(screen.getByLabelText("Email"), "member@scout.test");
    await userEvent.click(screen.getByRole("button", { name: /Continue as guest/ }));
    expect(await screen.findByText(/already has an account/)).toBeDefined();
    expect(replace).not.toHaveBeenCalled();
  });

  test("Back to sign in calls back without submitting", async () => {
    const guest = vi.spyOn(api, "guestSignIn");
    const onBack = vi.fn();
    render(<GuestSignIn onBack={onBack} />);
    await userEvent.click(screen.getByRole("button", { name: "Back to sign in" }));
    expect(onBack).toHaveBeenCalledOnce();
    expect(guest).not.toHaveBeenCalled();
  });
});

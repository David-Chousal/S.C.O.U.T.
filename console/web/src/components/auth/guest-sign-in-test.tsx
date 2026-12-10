import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { api } from "@/lib/api/client";
import { GuestSignIn } from "./guest-sign-in";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

function renderGuest(onBack = () => undefined) {
  vi.spyOn(api, "providers").mockResolvedValue({ github: false, google: false });
  return render(<GuestSignIn onBack={onBack} />);
}

/** Fill step one and ask for the code. */
async function askForCode(name = "Shoba", email = "shoba@scu.test") {
  await userEvent.type(screen.getByLabelText("Name"), name);
  await userEvent.type(screen.getByLabelText("Email"), email);
  await userEvent.click(screen.getByRole("button", { name: "Send code" }));
}

afterEach(() => {
  vi.restoreAllMocks();
  replace.mockReset();
});

describe("GuestSignIn", () => {
  test("asks for a name and an email, and no password", () => {
    renderGuest();
    expect(screen.getByLabelText("Name")).toBeDefined();
    expect(screen.getByLabelText("Email")).toBeDefined();
    expect(screen.queryByLabelText(/password/i)).toBeNull();
    expect(screen.queryByLabelText("Code")).toBeNull();
  });

  test("sends a code, then signs in with it and opens the Dashboard", async () => {
    const sendCode = vi.spyOn(api, "guestCode").mockResolvedValue({ ok: true });
    const signIn = vi.spyOn(api, "guestSignIn").mockResolvedValue({ ok: true });
    renderGuest();
    await askForCode();
    expect(sendCode).toHaveBeenCalledWith("Shoba", "shoba@scu.test");
    expect(screen.getByText(/shoba@scu\.test/)).toBeDefined();
    const field = screen.getByLabelText("Code");
    expect(document.activeElement).toBe(field);
    expect(field.getAttribute("autocomplete")).toBe("one-time-code");
    expect(field.getAttribute("inputmode")).toBe("numeric");
    await userEvent.type(field, "123456");
    await userEvent.click(screen.getByRole("button", { name: "Continue as guest" }));
    expect(signIn).toHaveBeenCalledWith("Shoba", "shoba@scu.test", "123456");
    expect(replace).toHaveBeenCalledWith("/dashboard/");
  });

  test("shows the server's reason when it will not send a code, and stays on the first step", async () => {
    vi.spyOn(api, "guestCode").mockRejectedValue(new Error("This email already has an account. Sign in with it instead."));
    renderGuest();
    await askForCode("X", "member@scout.test");
    expect(await screen.findByText(/already has an account/)).toBeDefined();
    expect(screen.queryByLabelText("Code")).toBeNull();
  });

  test("shows the reason when the code is wrong, and lets the guest try again", async () => {
    vi.spyOn(api, "guestCode").mockResolvedValue({ ok: true });
    vi.spyOn(api, "guestSignIn").mockRejectedValue(new Error("That code isn't right. Check the email and try again."));
    renderGuest();
    await askForCode();
    await userEvent.type(screen.getByLabelText("Code"), "000000");
    await userEvent.click(screen.getByRole("button", { name: "Continue as guest" }));
    expect(await screen.findByText(/isn't right/)).toBeDefined();
    expect(replace).not.toHaveBeenCalled();
    expect((screen.getByRole("button", { name: "Continue as guest" }) as HTMLButtonElement).disabled).toBe(false);
  });

  test("Use a different email goes back to the first step with the details kept", async () => {
    vi.spyOn(api, "guestCode").mockResolvedValue({ ok: true });
    renderGuest();
    await askForCode();
    await userEvent.click(screen.getByRole("button", { name: "Use a different email" }));
    expect((screen.getByLabelText("Email") as HTMLInputElement).value).toBe("shoba@scu.test");
    expect(screen.queryByLabelText("Code")).toBeNull();
  });

  test("Send a new code asks again for the same email", async () => {
    const sendCode = vi.spyOn(api, "guestCode").mockResolvedValue({ ok: true });
    renderGuest();
    await askForCode();
    await userEvent.click(screen.getByRole("button", { name: "Send a new code" }));
    expect(sendCode).toHaveBeenCalledTimes(2);
    expect(sendCode).toHaveBeenLastCalledWith("Shoba", "shoba@scu.test");
    expect(await screen.findByText(/new code is on its way/)).toBeDefined();
  });

  test("Google and GitHub on the guest card start a guest sign-in", async () => {
    vi.spyOn(api, "providers").mockResolvedValue({ github: true, google: true });
    render(<GuestSignIn onBack={() => undefined} />);
    const google = await screen.findByRole("link", { name: "Continue with Google" });
    expect(google.getAttribute("href")).toBe("/auth/google?guest=1");
    expect(screen.getByRole("link", { name: "Continue with GitHub" }).getAttribute("href")).toBe("/auth/github?guest=1");
  });

  test("Back to sign in calls back without sending anything", async () => {
    const sendCode = vi.spyOn(api, "guestCode");
    const onBack = vi.fn();
    renderGuest(onBack);
    await userEvent.click(screen.getByRole("button", { name: "Back to sign in" }));
    expect(onBack).toHaveBeenCalledOnce();
    expect(sendCode).not.toHaveBeenCalled();
  });
});

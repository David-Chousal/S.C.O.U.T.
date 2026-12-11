import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { api } from "@/lib/api/client";
import { ForgotPasswordForm } from "./token-forms";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }), useSearchParams: () => null }));

afterEach(() => vi.restoreAllMocks());

const SENT = "If that email belongs to a team account, a reset link is on its way. It works once, for 24 hours.";

describe("ForgotPasswordForm", () => {
  test("asks for a link by email and shows the reply, whatever the account", async () => {
    const request = vi.spyOn(api, "requestReset").mockResolvedValue({ ok: true, message: SENT });
    render(<ForgotPasswordForm />);
    await userEvent.type(screen.getByLabelText("Email"), " member@scout.test ");
    await userEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(request).toHaveBeenCalledWith("member@scout.test");
    expect(await screen.findByText(SENT)).toBeDefined();
    expect(screen.getByRole("button", { name: "Send again" })).toBeDefined();
    expect(document.title).toBe("Reset your password · S.C.O.U.T. Console");
  });

  test("shows a refusal, such as a rate limit, as an error", async () => {
    vi.spyOn(api, "requestReset").mockRejectedValue(new Error("Too many reset requests from here. Try again in 15 minutes."));
    render(<ForgotPasswordForm />);
    await userEvent.type(screen.getByLabelText("Email"), "member@scout.test");
    await userEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(await screen.findByText(/Too many reset requests/)).toBeDefined();
  });
});

import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";
import { InviteDialog } from "./invite-dialog";

const LINK = "https://console.test/invite/?token=abc";

function renderDialog(onInvited = vi.fn()) {
  render(<Toaster><InviteDialog open onClose={vi.fn()} onInvited={onInvited} /></Toaster>);
  return onInvited;
}

function stubClipboard(writeText: ReturnType<typeof vi.fn>) {
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  return writeText;
}

describe("InviteDialog", () => {
  test("emails the invite with the chosen role", async () => {
    const create = vi.spyOn(api, "createInvite").mockResolvedValue({ link: LINK, email: "new@scout.test", delivery: "sent" });
    const onInvited = renderDialog();
    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "new@scout.test");
    await userEvent.click(screen.getByRole("radio", { name: /Guest/ }));
    await userEvent.click(screen.getByRole("button", { name: "Send invite" }));
    expect(create).toHaveBeenCalledWith("new@scout.test", "guest");
    expect(onInvited).toHaveBeenCalled();
    create.mockRestore();
  });

  test("says the email went out and keeps the link out of sight", async () => {
    const create = vi.spyOn(api, "createInvite").mockResolvedValue({ link: LINK, email: "new@scout.test", delivery: "sent" });
    renderDialog();
    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "new@scout.test");
    await userEvent.click(screen.getByRole("button", { name: "Send invite" }));
    expect(screen.getByRole("dialog").textContent).toContain("We emailed an invite to new@scout.test");
    expect(screen.queryByText(LINK)).toBeNull();
    expect(screen.getByRole("dialog", { name: "Invite sent" })).toBeDefined();
    create.mockRestore();
  });

  test("copies the link as a second way to send it", async () => {
    const create = vi.spyOn(api, "createInvite").mockResolvedValue({ link: LINK, email: "new@scout.test", delivery: "sent" });
    renderDialog();
    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "new@scout.test");
    await userEvent.click(screen.getByRole("button", { name: "Send invite" }));
    const write = stubClipboard(vi.fn().mockResolvedValue(undefined));
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(write).toHaveBeenCalledWith(LINK);
    expect(await screen.findByText("Invite link copied")).toBeDefined();
    create.mockRestore();
  });

  test("shows the link when the browser refuses to copy it", async () => {
    const create = vi.spyOn(api, "createInvite").mockResolvedValue({ link: LINK, email: "new@scout.test", delivery: "sent" });
    renderDialog();
    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "new@scout.test");
    await userEvent.click(screen.getByRole("button", { name: "Send invite" }));
    stubClipboard(vi.fn().mockRejectedValue(new Error("denied")));
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(await screen.findByText(LINK)).toBeDefined();
    create.mockRestore();
  });

  test("cannot be sent twice while the first send is running", async () => {
    const create = vi.spyOn(api, "createInvite").mockReturnValue(new Promise(() => {}));
    renderDialog();
    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "new@scout.test");
    await userEvent.click(screen.getByRole("button", { name: "Send invite" }));
    await userEvent.click(screen.getByRole("button", { name: "Sending…" }));
    expect(create).toHaveBeenCalledTimes(1);
    create.mockRestore();
  });

  test.each([
    ["failed", "the email service refused it"],
    ["not_configured", "email isn't set up"],
    ["rate_limited", "today's email limit is reached"],
  ] as const)("falls back to the link when delivery is %s", async (delivery, why) => {
    const create = vi.spyOn(api, "createInvite").mockResolvedValue({ link: LINK, email: "new@scout.test", delivery });
    renderDialog();
    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "new@scout.test");
    await userEvent.click(screen.getByRole("button", { name: "Send invite" }));
    const note = screen.getByText(/^Couldn't email/).textContent ?? "";
    expect(note).toContain("Couldn't email new@scout.test");
    expect(note).toContain(why);
    expect(note).toContain("copy the link instead");
    expect(screen.getByText(LINK)).toBeDefined();
    expect(screen.getByRole("dialog", { name: "Invite not emailed" })).toBeDefined();
    create.mockRestore();
  });

  test("the chosen role is explained under the choice", async () => {
    renderDialog();
    for (const [role, words] of [["Guest", /changes nothing/], ["Member", /buoy settings/], ["Admin", /invites people/]] as const) {
      await userEvent.click(screen.getByRole("radio", { name: role }));
      expect(screen.getByText(words)).toBeDefined();
    }
  });

  test("says why the console refused it", async () => {
    const create = vi.spyOn(api, "createInvite").mockRejectedValue(new ApiError(400, "new@scout.test already has an account."));
    renderDialog();
    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "new@scout.test");
    await userEvent.click(screen.getByRole("button", { name: "Send invite" }));
    expect(screen.getByRole("alert").textContent).toContain("already has an account");
    create.mockRestore();
  });
});

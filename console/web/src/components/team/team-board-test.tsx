import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { Member, Role, Session, Team } from "@/lib/api/types";
import { SessionContext } from "@/lib/session";
import { TeamBoard } from "./team-board";

const member = (id: string, name: string, extra: Partial<Member> = {}): Member => ({
  id, email: `${id}@scout.test`, name, role: "member", disabled: 0, created_at: 0, has_password: 1, has_github: 0, has_google: 0, self_signup: 0, ...extra,
});

const TEAM: Team = {
  members: [
    member("me", "Ada", { role: "admin" }),
    member("john", "John", { last_active_at: Date.now() - 3 * 3600_000 }),
    member("visitor", "Vic", { role: "guest", self_signup: 1 }),
  ],
  invites: [],
};

function renderBoard(role: Role = "admin", team: Team = TEAM) {
  vi.spyOn(api, "team").mockResolvedValue(team);
  const session: Session = { csrf: "t", user: { id: "me", email: "me@scout.test", name: "Ada", role, hasPassword: true, github: false, google: false, selfSignup: false } };
  render(<SessionContext value={session}><Toaster><TeamBoard /></Toaster></SessionContext>);
}

const menuFor = (name: string) => screen.findByRole("button", { name: `Actions for ${name}` });
const rowOf = async (name: string) => (await screen.findAllByRole("row")).find((row) => row.textContent?.includes(name)) as HTMLElement;
const itemsIn = () => screen.getAllByRole("menuitem").map((item) => item.textContent);

afterEach(() => vi.restoreAllMocks());

describe("TeamBoard last active (TM1)", () => {
  test("each person shows when they were last active, or that they have not signed in", async () => {
    renderBoard();
    expect(await screen.findByRole("columnheader", { name: "Last active" })).toBeDefined();
    expect(within(await rowOf("John")).getByText("3 h ago")).toBeDefined();
    expect(within(await rowOf("Vic")).getByText("Not yet")).toBeDefined();
  });
});

describe("TeamBoard actions menu", () => {
  test("each row has one ⋯ menu instead of buttons: Reset link and Remove", async () => {
    renderBoard();
    await userEvent.click(await menuFor("John"));
    expect(itemsIn()).toEqual(["Reset link", "Remove"]);
    expect(screen.queryByRole("button", { name: /Hold to disable/ })).toBeNull();
  });

  test("Remove asks first, then removes the person's access", async () => {
    const setDisabled = vi.spyOn(api, "setDisabled").mockResolvedValue({ ok: true });
    renderBoard();
    await userEvent.click(await menuFor("John"));
    await userEvent.click(screen.getByRole("menuitem", { name: "Remove" }));
    expect(screen.getByRole("dialog", { name: "Remove John?" })).toBeDefined();
    expect(setDisabled).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(setDisabled).toHaveBeenCalledWith("john", true);
  });

  test("Cancel leaves them on the team", async () => {
    const setDisabled = vi.spyOn(api, "setDisabled").mockResolvedValue({ ok: true });
    renderBoard();
    await userEvent.click(await menuFor("John"));
    await userEvent.click(screen.getByRole("menuitem", { name: "Remove" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(setDisabled).not.toHaveBeenCalled();
  });

  test("someone locked out of two-factor: the admin proves who they are, then turns it off", async () => {
    const confirm = vi.spyOn(api, "confirmIdentity").mockResolvedValue({ ok: true });
    const off = vi.spyOn(api, "turnOffTwoFactorFor").mockResolvedValue({ ok: true });
    renderBoard("admin", { ...TEAM, members: [member("john", "John", { has_two_factor: 1 })] });
    await userEvent.click(await menuFor("John"));
    await userEvent.click(screen.getByRole("menuitem", { name: "Turn off two-factor" }));
    const box = within(screen.getByRole("dialog", { name: "Turn off two-factor for John?" }));
    await userEvent.type(box.getByLabelText("Current password"), "the admin passphrase");
    await userEvent.click(box.getByRole("button", { name: "Turn off" }));
    expect(confirm).toHaveBeenCalledWith("the admin passphrase");
    expect(off).toHaveBeenCalledWith("john");
  });

  test("Reset link shows the link to send", async () => {
    vi.spyOn(api, "resetLink").mockResolvedValue({ link: "https://console.test/reset/?token=abc", email: "john@scout.test", delivery: "sent" });
    renderBoard();
    await userEvent.click(await menuFor("John"));
    await userEvent.click(screen.getByRole("menuitem", { name: "Reset link" }));
    expect(await screen.findByText("https://console.test/reset/?token=abc")).toBeDefined();
    expect(screen.getByText(/Email sent to john@scout.test/)).toBeDefined();
  });

  test("a reset link that couldn't be emailed says to copy it instead", async () => {
    vi.spyOn(api, "resetLink").mockResolvedValue({ link: "https://console.test/reset/?token=abc", email: "john@scout.test", delivery: "failed" });
    renderBoard();
    await userEvent.click(await menuFor("John"));
    await userEvent.click(screen.getByRole("menuitem", { name: "Reset link" }));
    expect(await screen.findByText(/Couldn't email john@scout.test .*copy the link instead/)).toBeDefined();
  });

  test("you cannot remove yourself; a self-signed-up guest gets no reset link", async () => {
    renderBoard();
    await userEvent.click(await menuFor("Ada"));
    expect(itemsIn()).toEqual(["Reset link"]);
    await userEvent.keyboard("{Escape}");
    await userEvent.click(await menuFor("Vic"));
    expect(itemsIn()).toEqual(["Remove"]);
  });

  test("a member sees each role as plain text and no actions menu (audit 1, TM3)", async () => {
    renderBoard("member");
    expect(within(await rowOf("Ada")).getAllByText("Admin").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /Actions for John/ })).toBeNull();
    expect(screen.queryByRole("combobox", { name: /Role for/ })).toBeNull();
  });
});

describe("TeamBoard lowering your own role", () => {
  async function pickRole(email: string, role: string) {
    await userEvent.click(await screen.findByRole("button", { name: `Role for ${email}` }));
    await userEvent.click(screen.getByRole("option", { name: role }));
  }

  test("asks first, and Cancel leaves you an admin", async () => {
    const setRole = vi.spyOn(api, "setRole").mockResolvedValue({ ok: true });
    renderBoard();
    await pickRole("me@scout.test", "Member");
    expect(screen.getByRole("dialog", { name: "Change your own role to Member?" })).toBeDefined();
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(setRole).not.toHaveBeenCalled();
  });

  test("confirming changes your role", async () => {
    const setRole = vi.spyOn(api, "setRole").mockResolvedValue({ ok: true });
    renderBoard();
    await pickRole("me@scout.test", "Member");
    await userEvent.click(screen.getByRole("button", { name: "Change my role" }));
    expect(setRole).toHaveBeenCalledWith("me", "member");
  });

  test("someone else's role still changes straight away", async () => {
    const setRole = vi.spyOn(api, "setRole").mockResolvedValue({ ok: true });
    renderBoard();
    await pickRole("john@scout.test", "Guest");
    expect(setRole).toHaveBeenCalledWith("john", "guest");
  });
});

describe("TeamBoard on a phone", () => {
  function onPhone() {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === "(max-width: 639px)", media: query, onchange: null,
      addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
    }) as MediaQueryList);
  }
  afterEach(() => vi.unstubAllGlobals());

  test("the ⋯ menu offers the other roles before the row's actions", async () => {
    onPhone();
    renderBoard();
    await userEvent.click(await menuFor("John"));
    expect(itemsIn()).toEqual(["Make guest", "Make admin", "Reset link", "Remove"]);
  });

  test("choosing a role from the menu changes it", async () => {
    onPhone();
    const setRole = vi.spyOn(api, "setRole").mockResolvedValue({ ok: true });
    renderBoard();
    await userEvent.click(await menuFor("John"));
    await userEvent.click(screen.getByRole("menuitem", { name: "Make admin" }));
    expect(setRole).toHaveBeenCalledWith("john", "admin");
  });

  test("lowering your own role from the menu asks first", async () => {
    onPhone();
    const setRole = vi.spyOn(api, "setRole").mockResolvedValue({ ok: true });
    renderBoard();
    await userEvent.click(await menuFor("Ada"));
    await userEvent.click(screen.getByRole("menuitem", { name: "Make guest" }));
    expect(screen.getByRole("dialog", { name: "Change your own role to Guest?" })).toBeDefined();
    expect(setRole).not.toHaveBeenCalled();
  });

  test("a self-signed-up guest gets no role choices", async () => {
    onPhone();
    renderBoard();
    await userEvent.click(await menuFor("Vic"));
    expect(itemsIn()).toEqual(["Remove"]);
  });
});

describe("TeamBoard open invites", () => {
  const INVITED: Team = { ...TEAM, invites: [{ id: "i1", email: "new@scout.test", role: "member", expires_at: Date.UTC(2027, 0, 7, 18, 39) } as Team["invites"][number]] };

  test("an invite is a table row with its role and when it expires", async () => {
    renderBoard("admin", INVITED);
    const row = await rowOf("new@scout.test");
    expect(within(row).getByRole("cell", { name: "Member" })).toBeDefined();
    expect(within(row).getByRole("cell", { name: "7 Jan 2027 18:39 UTC" })).toBeDefined();
  });

  test("Revoke asks first", async () => {
    const revoke = vi.spyOn(api, "revokeInvite").mockResolvedValue({ ok: true });
    renderBoard("admin", INVITED);
    await userEvent.click(within(await rowOf("new@scout.test")).getByRole("button", { name: "Revoke" }));
    expect(revoke).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Revoke invite" }));
    expect(revoke).toHaveBeenCalledWith("i1");
  });
});

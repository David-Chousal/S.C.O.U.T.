import { afterEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { FieldLogEntry, Role, Session } from "@/lib/api/types";
import { toLocalInput } from "@/lib/field-log";
import { SessionContext } from "@/lib/session";
import * as shrink from "@/lib/shrink-photo";
import { LogTab } from "./log-tab";

const AT = Date.parse("2027-01-18T20:14:00Z");
const ENTRY: FieldLogEntry = { id: "e1", buoy_id: 1, kind: "cleaned", happened_at: AT, note: "Heavy algae", author: "John", photos: ["p1", "p2"], created_at: AT, updated_at: AT };

function renderTab(role: Role, entries: FieldLogEntry[]) {
  const read = vi.spyOn(api, "fieldLog").mockResolvedValue({ entries });
  const session: Session = { csrf: "t", user: { id: "u", email: "u@scout.test", name: "U", role, hasPassword: true, github: false, google: false, selfSignup: false } };
  render(<SessionContext value={session}><Toaster><LogTab buoy={{ buoy_id: 1, label: "Reef north" }} /></Toaster></SessionContext>);
  return read;
}
const photo = (name: string) => new File(["x"], name, { type: "image/jpeg" });

afterEach(() => vi.restoreAllMocks());

describe("LogTab", () => {
  test("shows what was done, when, by whom, the note and the photos", async () => {
    renderTab("guest", [ENTRY]);
    expect(await screen.findByText("Cleaned")).toBeDefined();
    expect(screen.getByText("18 Jan 2027 20:14 UTC")).toBeDefined();
    expect(screen.getByText("Heavy algae")).toBeDefined();
    expect(screen.getAllByRole("button", { name: /Open photo/ })).toHaveLength(2);
  });

  test("a guest reads the log, and is told why Log a visit does nothing", async () => {
    renderTab("guest", [ENTRY]);
    await userEvent.click(await screen.findByRole("button", { name: "Log a visit" }));
    expect(screen.getByText("Guests can look but not change anything.")).toBeDefined();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("button", { name: /Actions for/ })).toBeNull();
  });

  test("logs a visit at the time the work happened and reloads the list", async () => {
    const read = renderTab("member", []);
    const add = vi.spyOn(api, "addFieldLogEntry").mockResolvedValue({ id: "new" });
    await userEvent.click(await screen.findByRole("button", { name: "Log a visit" }));
    fireEvent.change(screen.getByLabelText("When it was done"), { target: { value: toLocalInput(AT) } });
    await userEvent.type(screen.getByLabelText("Note"), "All good");
    await userEvent.click(screen.getByRole("button", { name: "Save entry" }));
    expect(add).toHaveBeenCalledWith(1, { kind: "inspected", happened_at: AT, note: "All good" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(read).toHaveBeenCalledTimes(2);
  });

  test("a photo that does not go through keeps the form open, and saving again sends only that one", async () => {
    renderTab("member", []);
    vi.spyOn(shrink, "shrinkPhoto").mockImplementation(async (file) => file);
    const add = vi.spyOn(api, "addFieldLogEntry").mockResolvedValue({ id: "new" });
    const edit = vi.spyOn(api, "editFieldLogEntry").mockResolvedValue({ ok: true });
    const send = vi.spyOn(api, "addFieldLogPhoto").mockResolvedValueOnce({ id: "a" }).mockRejectedValueOnce(new Error("No signal.")).mockResolvedValue({ id: "b" });
    await userEvent.click(await screen.findByRole("button", { name: "Log a visit" }));
    await userEvent.upload(screen.getByLabelText("Choose photos"), [photo("one.jpg"), photo("two.jpg")]);
    await userEvent.click(screen.getByRole("button", { name: "Save entry" }));
    expect(await screen.findByText(/1 photo did not go through\. No signal\./)).toBeDefined();
    expect(screen.queryByText("one.jpg")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(add).toHaveBeenCalledTimes(1);
    expect(edit).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledTimes(3);
  });

  test("editing keeps the entry's own time and removes only the photos taken off", async () => {
    const at = AT + 12_345;
    renderTab("member", [{ ...ENTRY, happened_at: at }]);
    const edit = vi.spyOn(api, "editFieldLogEntry").mockResolvedValue({ ok: true });
    const drop = vi.spyOn(api, "deleteFieldLogPhoto").mockResolvedValue({ ok: true });
    await userEvent.click(await screen.findByRole("button", { name: /Actions for Cleaned/ }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    await userEvent.click(screen.getByRole("button", { name: "Remove photo 1" }));
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(edit).toHaveBeenCalledWith("e1", { kind: "cleaned", happened_at: at, note: "Heavy algae" });
    expect(drop.mock.calls).toEqual([["p1"]]);
  });

  test("deleting asks first", async () => {
    renderTab("member", [ENTRY]);
    const remove = vi.spyOn(api, "deleteFieldLogEntry").mockResolvedValue({ ok: true });
    await userEvent.click(await screen.findByRole("button", { name: /Actions for Cleaned/ }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(remove).not.toHaveBeenCalled();
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));
    expect(remove).toHaveBeenCalledWith("e1");
  });

  test("a photo opens large and steps to the next", async () => {
    renderTab("guest", [ENTRY]);
    await userEvent.click((await screen.findAllByRole("button", { name: /Open photo/ }))[0]);
    expect(screen.getByAltText("Cleaned, photo 1 of 2").getAttribute("src")).toBe("/api/field-log/photos/p1");
    await userEvent.click(screen.getByRole("button", { name: "Next photo" }));
    expect(screen.getByAltText("Cleaned, photo 2 of 2")).toBeDefined();
  });
});

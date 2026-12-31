import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { Buoy, FirmwareJob, Role, Session } from "@/lib/api/types";
import { SessionContext } from "@/lib/session";
import { FirmwareTab } from "./firmware-tab";

const JOB: FirmwareJob = { id: "j1", buoy_id: 1, version: "v0.3.0", size: 90000, sha256: "ab".repeat(32), state: "staged", detail: null, uploaded_by: "David", uploaded_at: 1, updated_at: 2 };

function open(jobs: FirmwareJob[], { role = "admin", disconnected = null }: { role?: Role; disconnected?: number | null } = {}) {
  const read = vi.spyOn(api, "firmware").mockResolvedValue({ jobs });
  vi.spyOn(api, "readings").mockResolvedValue({ readings: [{ fw_version: "v0.2.0" }] });
  const session: Session = { csrf: "t", user: { id: "u", email: "u@scout.test", name: "U", role, hasPassword: true, github: false, google: false, selfSignup: false } };
  render(<SessionContext value={session}><Toaster><FirmwareTab buoy={{ buoy_id: 1, label: "Reef north", disconnected_at: disconnected } as Buoy} /></Toaster></SessionContext>);
  return read;
}

afterEach(() => vi.restoreAllMocks());

describe("FirmwareTab", () => {
  test("shows what the buoy runs, says stations cannot fetch updates yet, and what each one is doing", async () => {
    open([JOB, { ...JOB, id: "j0", version: "v0.2.0", state: "rolled_back", detail: "no packet in 3 slots" }]);
    expect(await screen.findByText("Firmware v0.2.0 in the newest reading")).toBeDefined();
    expect(screen.getByText(/Shore stations can't fetch updates from here yet/)).toBeDefined();
    expect(screen.getByText("At the station")).toBeDefined();
    expect(screen.getByText(/Reported: no packet in 3 slots\./)).toBeDefined();
    expect(screen.getAllByRole("button", { name: /^Cancel v/ })).toHaveLength(1);
  });

  test("an admin uploads a bundle, and a refusal stays in the dialog", async () => {
    const upload = vi.spyOn(api, "uploadFirmware").mockRejectedValueOnce(new Error("Not a .scoutfw bundle (bad manifest magic).")).mockResolvedValueOnce({ job: JOB });
    const read = open([]);
    await userEvent.click(await screen.findByRole("button", { name: "Upload firmware" }));
    const file = new File(["x"], "scout-v0.3.0.scoutfw");
    await userEvent.upload(screen.getByLabelText(/Signed bundle/), file);
    await userEvent.click(screen.getByRole("button", { name: "Upload" }));
    expect(await screen.findByText(/bad manifest magic/)).toBeDefined();
    await userEvent.click(screen.getByRole("button", { name: "Upload" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(upload).toHaveBeenLastCalledWith(1, file);
    expect(read).toHaveBeenCalledTimes(2);
  });

  test("canceling asks first", async () => {
    const cancel = vi.spyOn(api, "cancelFirmware").mockResolvedValue({ ok: true });
    open([JOB]);
    await userEvent.click(await screen.findByRole("button", { name: "Cancel v0.3.0" }));
    expect(cancel).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Cancel update" }));
    await waitFor(() => expect(cancel).toHaveBeenCalledWith("j1"));
  });

  test("members can look but not upload, and nothing goes to a disconnected buoy", async () => {
    open([], { role: "member" });
    await userEvent.click(await screen.findByRole("button", { name: "Upload firmware" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("a disconnected buoy says why it cannot be updated", async () => {
    open([], { disconnected: 5 });
    await userEvent.click(await screen.findByRole("button", { name: "Upload firmware" }));
    expect(screen.getByText(/This buoy is disconnected/)).toBeDefined();
  });
});

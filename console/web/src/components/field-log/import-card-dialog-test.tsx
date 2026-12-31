import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import { DATA_CHANGED } from "@/lib/data-changed";
import { ImportCardDialog } from "./import-card-dialog";

const line = (buoy: string, seq: number) => `1,${buoy},2026-12-0${seq + 1}T00:00:00Z,${seq},25.3,812,0.654,,3.91,60,,,,0.2.0`;
const file = (...lines: string[]) => new File([lines.join("\n")], "20261201.CSV", { type: "text/csv" });

function open() {
  const onClose = vi.fn();
  render(<Toaster><ImportCardDialog buoy={{ buoy_id: 1, label: "Reef north" }} onClose={onClose} /></Toaster>);
  return onClose;
}
const choose = (...files: File[]) => userEvent.upload(screen.getByLabelText("Card files"), files);

afterEach(() => vi.restoreAllMocks());

describe("ImportCardDialog", () => {
  test("checks the card first, then imports it and tells the page", async () => {
    const send = vi.spyOn(api, "importCard").mockResolvedValue({ added: 1, completed: 1, unchanged: 0, skipped: 0 });
    const changed = vi.fn();
    window.addEventListener(DATA_CHANGED, changed, { once: true });
    const onClose = open();
    await choose(file(line("SCOUT-01", 0), line("SCOUT-01", 1)));
    expect(await screen.findByText("2 readings, 1 Dec 2026 00:00 to 2 Dec 2026 00:00 UTC.")).toBeDefined();
    expect(send.mock.calls.map((call) => call[2])).toEqual([true]);
    await userEvent.click(screen.getByRole("button", { name: "Import" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(send.mock.calls.map((call) => call[2])).toEqual([true, false]);
    expect(changed).toHaveBeenCalled();
    expect(screen.getByText("Card imported: 1 new, 1 filled in")).toBeDefined();
  });

  test("another buoy's card is refused by name, and nothing is sent", async () => {
    const send = vi.spyOn(api, "importCard");
    open();
    await choose(file(line("SCOUT-02", 0)));
    expect(await screen.findByText(/This card is from SCOUT-02, not Reef north/)).toBeDefined();
    expect(send).not.toHaveBeenCalled();
  });

  test("a card already imported has nothing to import", async () => {
    vi.spyOn(api, "importCard").mockResolvedValue({ added: 0, completed: 0, unchanged: 1, skipped: 0 });
    open();
    await choose(file(line("SCOUT-01", 0), "cut sho"));
    expect(await screen.findByText(/Everything on this card is already here/)).toBeDefined();
    expect(screen.getByText("Left out: 1 line could not be read.")).toBeDefined();
    expect((screen.getByRole("button", { name: "Import" }) as HTMLButtonElement).disabled).toBe(true);
  });

  test("an import cut off part way says so and can carry on", async () => {
    vi.spyOn(api, "importCard").mockResolvedValueOnce({ added: 1, completed: 0, unchanged: 0, skipped: 0 }).mockRejectedValueOnce(new Error("No signal."));
    const onClose = open();
    await choose(file(line("SCOUT-01", 0)));
    await userEvent.click(await screen.findByRole("button", { name: "Import" }));
    expect(await screen.findByText(/stopped part way.*No signal\./)).toBeDefined();
    expect((screen.getByRole("button", { name: "Import" }) as HTMLButtonElement).disabled).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });
});

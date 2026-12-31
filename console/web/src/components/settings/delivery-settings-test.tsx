import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { AlertDelivery } from "@/lib/api/types";
import { DeliverySettings } from "./delivery-settings";

const NONE: AlertDelivery = { paused_until: null, quiet: null, weekly_summary: false };

function open(delivery: Partial<AlertDelivery> = {}) {
  const set = vi.spyOn(api, "setAlertDelivery").mockResolvedValue(NONE);
  render(<Toaster><DeliverySettings delivery={{ ...NONE, ...delivery }} reload={vi.fn()} /></Toaster>);
  return set;
}

async function pick(label: string, option: string) {
  await userEvent.click(screen.getByLabelText(label));
  await userEvent.click(screen.getByRole("option", { name: option }));
}

afterEach(() => vi.restoreAllMocks());

describe("DeliverySettings", () => {
  test("alerts can be paused for a day", async () => {
    const set = open();
    await pick("Pause alert emails", "For 1 day");
    expect(set).toHaveBeenCalledWith({ pause_hours: 24 });
  });

  test("a running pause says when it ends and can be ended", async () => {
    const set = open({ paused_until: Date.UTC(2026, 11, 31, 9, 0) });
    expect(screen.getByText("Paused until 31 Dec 2026 09:00 UTC.")).toBeDefined();
    await pick("Pause alert emails", "Resume now");
    expect(set).toHaveBeenCalledWith({ pause_hours: 0 });
  });

  test("quiet hours start overnight in this browser's zone", async () => {
    const set = open();
    await userEvent.click(screen.getByRole("switch", { name: "Quiet hours" }));
    expect(set).toHaveBeenCalledWith({ quiet: { start: 22, end: 7, zone: Intl.DateTimeFormat().resolvedOptions().timeZone } });
  });

  test("changing an hour keeps the zone the hours were set in", async () => {
    const set = open({ quiet: { start: 22, end: 7, zone: "Pacific/Honolulu" } });
    await pick("Quiet hours end", "08:00");
    expect(set).toHaveBeenCalledWith({ quiet: { start: 22, end: 8, zone: "Pacific/Honolulu" } });
  });

  test("the weekly summary turns on", async () => {
    const set = open();
    await userEvent.click(screen.getByRole("switch", { name: "Weekly summary" }));
    expect(set).toHaveBeenCalledWith({ weekly_summary: true });
  });
});

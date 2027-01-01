import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { api } from "@/lib/api/client";
import type { StorageReport } from "@/lib/api/types";
import { SystemTab } from "./system-tab";

const REPORT: StorageReport = {
  usage: { month: "2026-10", writes: 3, reads: 1, storedBytes: 1200, objects: 3 },
  budget: { writesPerMonth: 100000, readsPerMonth: 1000000, storedBytes: 2000000000, maxObjectBytes: 25000000 },
  lastBackup: { key: "backups/2026-10-31.sql.gz", bytes: 413 },
  bound: true,
};

afterEach(() => vi.restoreAllMocks());

const show = (change: Partial<StorageReport> = {}) => {
  vi.spyOn(api, "storage").mockResolvedValue({ ...REPORT, ...change });
  render(<SystemTab />);
};
const keyAgo = (hours: number) => `backups/${new Date(Date.now() - hours * 3600 * 1000).toISOString().slice(0, 10)}.sql.gz`;

describe("SystemTab", () => {
  test("shows each use against the console's limit", async () => {
    show();
    expect((await screen.findByRole("meter", { name: "Writes this month" })).getAttribute("aria-valuetext")).toBe("3 of 100,000");
  });

  test("says in words when a limit is near", async () => {
    show({ usage: { ...REPORT.usage, writes: 85000 } });
    expect(await screen.findByText(/near the limit/)).toBeDefined();
  });

  test("warns when a nightly backup was missed, and not when it is fresh", async () => {
    show({ lastBackup: { key: keyAgo(72), bytes: 413 } });
    expect(await screen.findByText("A backup was missed.")).toBeDefined();
  });

  test("a backup from today raises no warning", async () => {
    show({ lastBackup: { key: keyAgo(0), bytes: 413 } });
    expect(await screen.findByText(keyAgo(0))).toBeDefined();
    expect(screen.queryByText("A backup was missed.")).toBeNull();
  });

  test("shows Fred's use today", async () => {
    show({ assistant: { day: "2026-11-05", questions: 12, model_calls: 30, tokens_in: 9000, tokens_out: 1000, fallbacks: 2, people: 3 } });
    expect(await screen.findByRole("heading", { name: "Fred today" })).toBeDefined();
    expect(screen.getByText("10,000")).toBeDefined();
  });

  test("warns when no bucket is bound", async () => {
    show({ bound: false, lastBackup: null });
    expect(await screen.findByText(/No R2 bucket is bound/)).toBeDefined();
  });
});

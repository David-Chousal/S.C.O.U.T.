import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { Buoy } from "@/lib/api/types";
import { ReportBuilder } from "./report-builder";

const buoy = (buoy_id: number, label: string) => ({ buoy_id, label }) as Buoy;
const COLUMNS = ["temp_c", "turbidity_adc", "turbidity_v", "turbidity_fau", "battery_v", "flags"];
const NOW = Date.parse("2026-10-31T12:00:00Z");

function renderBuilder(canDownload = true, onCreated = vi.fn()) {
  vi.spyOn(api, "readingsBetween").mockResolvedValue({ readings: [] });
  render(<Toaster><ReportBuilder buoys={[buoy(1, "Reef north"), buoy(2, "Reef south")]} columns={COLUMNS}
    canDownload={canDownload} canEdit={canDownload} now={NOW} onCreated={onCreated} recent={null} /></Toaster>);
  return onCreated;
}

afterEach(() => vi.restoreAllMocks());

describe("ReportBuilder", () => {
  test("starts with every buoy, the last 7 days and the three main variables", async () => {
    renderBuilder();
    await userEvent.click(screen.getByRole("button", { name: "Report settings" }));
    expect(screen.getByRole("button", { name: "Reef north" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Date range" }).textContent).toContain("Last 7 days");
    await userEvent.click(screen.getByRole("group", { name: "Summary table block" }));
    expect((screen.getByLabelText(/Water temperature/) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText(/^Flags/) as HTMLInputElement).checked).toBe(false);
  });

  test("the preview names the buoys and the range at once, with no Generate step", async () => {
    renderBuilder();
    const paper = within(screen.getByLabelText("Report preview"));
    expect(paper.getByText("2026-10-24 to 2026-10-31 (UTC)")).toBeDefined();
    // Each block whose buoys are all empty says so once (RP3), not once per buoy.
    expect(await paper.findAllByText("No readings in this range. Widen the dates under Report settings.")).toHaveLength(2);
  });

  test("CSV asks for the report's range and hands back the link", async () => {
    const create = vi.spyOn(api, "createReport").mockResolvedValue({ id: "r1", link: "/api/reports/r1/file?t=abc", rows: 12 });
    const onCreated = renderBuilder();
    await userEvent.click(screen.getByRole("button", { name: "Report settings" }));
    await userEvent.click(screen.getByRole("button", { name: "Reef south" }));
    await userEvent.click(screen.getByRole("button", { name: "More report actions" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Download CSV" }));
    expect(create).toHaveBeenCalledWith({ buoys: [1], from: "2026-10-24T12:00:00Z", to: "2026-10-31T12:00:00Z",
      columns: ["temp_c", "turbidity_v", "battery_v"] });
    expect(onCreated).toHaveBeenCalledWith("/api/reports/r1/file?t=abc");
  });

  test("a guest can preview and print but not make a CSV", async () => {
    renderBuilder(false);
    await userEvent.click(screen.getByRole("button", { name: "More report actions" }));
    expect(screen.queryByRole("menuitem", { name: "Download CSV" })).toBeNull();
    await waitFor(() => expect((screen.getByRole("menuitem", { name: "Print" }) as HTMLButtonElement).disabled).toBe(false));
  });

  test("unticking a variable on a block changes that block, and undo brings it back", async () => {
    vi.spyOn(api, "readingsBetween").mockResolvedValue({ readings: [{ timestamp_utc: "2026-10-30T00:00:00Z", record_seq: "1", temp_c: "27", turbidity_fau: "1", battery_v: "3.7" }] });
    render(<Toaster><ReportBuilder buoys={[buoy(1, "Reef north")]} columns={COLUMNS} canDownload canEdit now={NOW} onCreated={vi.fn()} recent={null} /></Toaster>);
    await within(screen.getByLabelText("Report preview")).findAllByText("Water temperature (°C)");
    await userEvent.click(screen.getByRole("group", { name: "Summary table block" }));
    await userEvent.click(screen.getByLabelText(/Water temperature/));
    const paper = () => within(screen.getByLabelText("Report preview"));
    expect(paper().queryByText("Water temperature (°C)")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(paper().getByText("Water temperature (°C)")).toBeDefined();
  });
});

test("custom days are picked on the date range's calendar, and the report covers them", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  const read = vi.spyOn(api, "readingsBetween").mockResolvedValue({ readings: [] });
  render(<Toaster><ReportBuilder buoys={[buoy(1, "Reef north")]} columns={COLUMNS} canDownload canEdit now={NOW} onCreated={vi.fn()} recent={null} /></Toaster>);
  await userEvent.click(screen.getByRole("button", { name: "Report settings" }));
  await userEvent.click(screen.getByRole("button", { name: "Date range" }));
  await userEvent.click(screen.getByRole("button", { name: "Thursday, 1 October 2026" }));
  await userEvent.click(screen.getByRole("button", { name: "Saturday, 3 October 2026" }));
  expect(screen.getByRole("button", { name: "Date range" }).textContent).toContain("1 Oct 2026 to 3 Oct 2026");
  await waitFor(() => expect(read).toHaveBeenCalledWith(1, "2026-10-01T00:00:00Z", "2026-10-03T23:59:59Z"));
  vi.useRealTimers();
});

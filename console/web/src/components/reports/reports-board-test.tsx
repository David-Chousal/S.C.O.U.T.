import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { Toaster } from "@/components/feedback/toaster";
import type { ReportItem } from "@/lib/api/types";
import { RecentReports } from "./reports-board";

const NOW = Date.parse("2026-12-30T12:00:00Z");
const report = (id: string, rows: number, expires_at: number) => ({ id, rows, expires_at, created_at: NOW - 1000,
  params: { from: "2026-11-12T00:00:00Z", to: "2026-11-19T00:00:00Z", buoys: [1] } }) as unknown as ReportItem;
const renderList = (reports: ReportItem[]) => render(<Toaster><RecentReports reports={reports} canDownload now={NOW} /></Toaster>);

test("a CSV whose file was deleted is not listed", () => {
  renderList([report("kept", 12, NOW + 1), report("gone", 27, NOW - 1)]);
  expect(screen.getByText(/12 readings/)).toBeDefined();
  expect(screen.queryByText(/27 readings/)).toBeNull();
});

test("with every file deleted, the list says there are none", () => {
  renderList([report("gone", 27, NOW - 1)]);
  expect(screen.getByText("None right now.")).toBeDefined();
});

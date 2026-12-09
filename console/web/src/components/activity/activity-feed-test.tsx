import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { api } from "@/lib/api/client";
import type { AuditEntry } from "@/lib/api/types";
import { ActivityFeed } from "./activity-feed";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));

const NOW = Date.now();
const ENTRIES: AuditEntry[] = [
  { id: 1, at: NOW - 60000, actor_label: "Guest Person", action: "user.guest_signup", target: "g@example.com", before_json: null, after_json: null },
  { id: 2, at: NOW - 120000, actor_label: "David", action: "buoy.rename", target: "1", before_json: '{"label":"Bench Test"}', after_json: '{"label":"SCOUT-01"}' },
  { id: 3, at: NOW - 180000, actor_label: "Isabella", action: "device.create", target: "shore-1", before_json: null, after_json: null },
];

afterEach(() => { vi.restoreAllMocks(); window.history.replaceState(null, "", "/"); });

describe("ActivityFeed", () => {
  test("shows changes as sentences under a day heading, with sign-ins hidden until asked for", async () => {
    vi.spyOn(api, "audit").mockResolvedValue({ entries: ENTRIES });
    render(<ActivityFeed />);
    expect(await screen.findByText("David renamed Buoy 1")).toBeDefined();
    expect(screen.getByRole("heading", { name: "Today" })).toBeDefined();
    expect(screen.queryByText(/signed in as a guest/)).toBeNull();
    await userEvent.click(screen.getByRole("checkbox", { name: "Show sign-ins" }));
    expect(screen.getByText("Guest Person signed in as a guest")).toBeDefined();
  });

  test("shows the old value struck through beside the new one", async () => {
    vi.spyOn(api, "audit").mockResolvedValue({ entries: ENTRIES });
    render(<ActivityFeed />);
    expect((await screen.findByText("Bench Test")).tagName).toBe("DEL");
    expect(screen.getByText("SCOUT-01").tagName).toBe("INS");
  });

  test("filters by kind and keeps the filter in the address", async () => {
    vi.spyOn(api, "audit").mockResolvedValue({ entries: ENTRIES });
    render(<ActivityFeed />);
    await screen.findByText("David renamed Buoy 1");
    await userEvent.click(screen.getByRole("button", { name: "Kind" }));
    await userEvent.click(screen.getByRole("option", { name: "Stations" }));
    expect(screen.queryByText("David renamed Buoy 1")).toBeNull();
    expect(screen.getByText("Isabella made a station token for shore-1")).toBeDefined();
    expect(window.location.search).toContain("kind=stations");
  });
  test("pages its changes 20 at a time in the standard table frame", async () => {
    const many = Array.from({ length: 25 }, (_, i) => ({ ...ENTRIES[1], id: 100 + i, at: NOW - (i + 1) * 60000 }));
    vi.spyOn(api, "audit").mockResolvedValue({ entries: many });
    render(<ActivityFeed />);
    expect(await screen.findByText("1–20 of 25 changes")).toBeDefined();
    expect(screen.getAllByText("David renamed Buoy 1")).toHaveLength(20);
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getAllByText("David renamed Buoy 1")).toHaveLength(5);
  });
});

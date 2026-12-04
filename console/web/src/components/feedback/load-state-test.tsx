import { describe, expect, test, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { DelayedSkeleton, Freshness, LoadFailure } from "./load-state";

const T = Date.UTC(2026, 10, 18, 21, 3, 12);

describe("Freshness", () => {
  test("says how old the data is", () => {
    render(<Freshness updatedAt={T - 12_000} error="" onRetry={() => {}} now={T} />);
    expect(screen.getByText("Updated 12 s ago")).toBeDefined();
  });

  test("turns to caution once the data is past 90 seconds old", () => {
    const { container } = render(<Freshness updatedAt={T - 120_000} error="" onRetry={() => {}} now={T} />);
    expect(screen.getByText("Updated 2 min ago")).toBeDefined();
    expect(container.querySelector(".sc-freshness--late")).not.toBeNull();
  });

  test("a failed refresh keeps the time of the data shown and offers Retry", () => {
    const retry = vi.fn();
    render(<Freshness updatedAt={T} error="Can't reach the console." onRetry={retry} now={T + 40_000} />);
    expect(screen.getByRole("status").textContent).toContain("Couldn't refresh · showing data from 21:03:12 UTC");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});

describe("LoadFailure", () => {
  test("names the problem and offers Retry", () => {
    const retry = vi.fn();
    render(<LoadFailure error="Can't reach the console." onRetry={retry} />);
    expect(screen.getByRole("alert").textContent).toContain("Can't reach the console.");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});

describe("DelayedSkeleton", () => {
  test("stays empty for 200 ms so a fast load does not flash", () => {
    vi.useFakeTimers();
    const { container } = render(<DelayedSkeleton rows={3} label="Loading the fleet" />);
    expect(container.querySelectorAll(".sc-skel").length).toBe(0);
    act(() => { vi.advanceTimersByTime(250); });
    expect(container.querySelectorAll(".sc-skel").length).toBeGreaterThan(0);
    expect(screen.getByLabelText("Loading the fleet")).toBeDefined();
    vi.useRealTimers();
  });
});

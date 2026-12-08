import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Toaster, useToast } from "./toaster";
import type { ToastInput } from "./toaster";

function Trigger({ toast }: { toast: ToastInput }) {
  const { show } = useToast();
  return <button type="button" onClick={() => show(toast)}>Go</button>;
}

function setup(toast: ToastInput) {
  render(<Toaster><Trigger toast={toast} /></Toaster>);
  fireEvent.click(screen.getByRole("button", { name: "Go" }));
}

describe("Toaster", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test("shows a success toast as a status message", () => {
    setup({ tone: "ok", title: "Synced 4,120 rows from Google Ads" });
    expect(screen.getByRole("status").textContent).toContain("Synced 4,120 rows from Google Ads");
  });

  test("dismisses success toasts after five seconds, not before", () => {
    setup({ tone: "ok", title: "Synced" });
    act(() => vi.advanceTimersByTime(4500));
    expect(screen.getByText("Synced")).toBeDefined();
    act(() => vi.advanceTimersByTime(500));
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByText("Synced")).toBeNull();
  });

  test("still dismisses when the page re-renders while the toast is up", () => {
    const { rerender } = render(<Toaster><Trigger toast={{ tone: "ok", title: "Connected" }} /></Toaster>);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    for (let second = 0; second < 5; second += 1) {
      act(() => vi.advanceTimersByTime(1000));
      rerender(<Toaster><Trigger toast={{ tone: "ok", title: "Connected" }} /></Toaster>);
    }
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByText("Connected")).toBeNull();
  });

  test("runs its action and goes away", () => {
    const undo = vi.fn();
    setup({ tone: "ok", title: "Buoy renamed", action: { label: "Undo", onSelect: undo } });
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByText("Buoy renamed")).toBeNull();
  });

  test("keeps failures until clicked away", () => {
    setup({ tone: "failed", title: "Sync failed" });
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByRole("alert").textContent).toContain("Sync failed");
    fireEvent.click(screen.getByRole("alert"));
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("a failure with no reason still says what to do next (CP5)", () => {
    setup({ tone: "failed", title: "Not saved" });
    expect(screen.getByRole("alert").textContent).toContain("Try again. If it keeps failing, reload the page or ask an admin.");
  });

  test("a failure that gives its own reason keeps it", () => {
    setup({ tone: "failed", title: "Not saved", detail: "Only an admin can do that." });
    expect(screen.getByRole("alert").textContent).not.toContain("Try again");
  });

  test("a sideways swipe dismisses it", () => {
    setup({ tone: "failed", title: "Not saved" });
    const toast = screen.getByRole("alert");
    fireEvent.pointerDown(toast, { clientX: 100, clientY: 10 });
    fireEvent.pointerMove(toast, { clientX: 180, clientY: 12 });
    fireEvent.pointerUp(toast);
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

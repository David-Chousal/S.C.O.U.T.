import { afterEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { stubPhone } from "@/lib/phone-test-helper";
import { Dialog } from "./dialog";

describe("Dialog", () => {
  test("renders nothing when closed", () => {
    render(<Dialog open={false} title="Disconnect Meta Ads?" onClose={vi.fn()}>Body</Dialog>);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("is labelled by its title and moves focus inside", () => {
    render(<Dialog open title="Disconnect Meta Ads?" onClose={vi.fn()} footer={<button type="button">Cancel</button>}>Body</Dialog>);
    const dialog = screen.getByRole("dialog", { name: "Disconnect Meta Ads?" });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  test("closes on Escape", async () => {
    const onClose = vi.fn();
    render(<Dialog open title="Disconnect Meta Ads?" onClose={onClose}>Body</Dialog>);
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });

  test("keeps Tab focus inside the dialog", async () => {
    render(
      <>
        <button type="button">Outside</button>
        <Dialog open title="Disconnect Meta Ads?" onClose={vi.fn()} footer={<button type="button">Cancel</button>}>Body</Dialog>
      </>,
    );
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);
  });
});

describe("Dialog on a phone", () => {
  afterEach(() => vi.unstubAllGlobals());

  test("a wide dialog fills the screen and offers Back instead of Close", async () => {
    stubPhone();
    const onClose = vi.fn();
    render(<Dialog open wide title="Temperature" onClose={onClose}>Charts</Dialog>);
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  test("a form dialog keeps Close", () => {
    stubPhone();
    render(<Dialog open title="Add a buoy" onClose={vi.fn()}>Form</Dialog>);
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
  });

  test("a tap on the backdrop closes on the click, so it never lands on the page beneath", () => {
    stubPhone();
    const onClose = vi.fn();
    render(<Dialog open title="Add a buoy" onClose={onClose}>Form</Dialog>);
    const scrim = screen.getByRole("dialog").parentElement as HTMLElement;
    fireEvent.pointerDown(scrim);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(scrim);
    expect(onClose).toHaveBeenCalledOnce();
  });

  test("a confirmation is marked to stay a centred box", () => {
    stubPhone();
    render(<Dialog open confirm title="Delete SCOUT-01?" onClose={vi.fn()}>Gone</Dialog>);
    expect(screen.getByRole("dialog").parentElement?.className).toContain("sc-scrim--confirm");
  });
});

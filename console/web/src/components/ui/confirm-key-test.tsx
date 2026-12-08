import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmKey } from "./confirm-key";

describe("ConfirmKey", () => {
  test("one click asks, the red key in the dialog acts, Cancel does nothing", async () => {
    const onConfirm = vi.fn();
    render(<ConfirmKey label="Revoke" title="Revoke the token Laptop?" confirmLabel="Revoke token" onConfirm={onConfirm}>It stops working at once.</ConfirmKey>);
    await userEvent.click(screen.getByRole("button", { name: "Revoke" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Revoke" }));
    const confirm = screen.getByRole("button", { name: "Revoke token" });
    expect(confirm.className).toContain("sc-key--danger");
    await userEvent.click(confirm);
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

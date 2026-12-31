import { afterEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { stubPhone } from "@/lib/phone-test-helper";
import { ActionMenu } from "./action-menu";

function setup() {
  const onSync = vi.fn();
  const onDisconnect = vi.fn();
  render(
    <ActionMenu
      label="Meta Ads actions"
      items={[
        { label: "Sync now", icon: "sync", onSelect: onSync },
        { label: "Disconnect", icon: "close", onSelect: onDisconnect, danger: true },
      ]}
    />,
  );
  return { onSync, onDisconnect, trigger: screen.getByRole("button", { name: "Meta Ads actions" }) };
}

describe("ActionMenu", () => {
  test("opens on click and focuses the first item", async () => {
    const { trigger } = setup();
    await userEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Sync now" }));
  });

  test("runs the chosen action and closes", async () => {
    const { trigger, onDisconnect } = setup();
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("menuitem", { name: "Disconnect" }));
    expect(onDisconnect).toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  test("moves with arrow keys", async () => {
    const { trigger } = setup();
    await userEvent.click(trigger);
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Disconnect" }));
  });

  test("closes on Escape and returns focus to the trigger", async () => {
    const { trigger } = setup();
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  test("with one action it is a plain button that runs it, not a menu", async () => {
    const onInfo = vi.fn();
    render(<ActionMenu label="Actions for shore-1" items={[{ label: "Info", icon: "info", onSelect: onInfo }]} />);
    expect(screen.queryByRole("button", { name: "Actions for shore-1" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Info" }));
    expect(onInfo).toHaveBeenCalledOnce();
  });

  test("a table can keep the ⋯ for one action so its rows match", async () => {
    render(<ActionMenu alwaysMenu label="Actions for Ada" items={[{ label: "Reset link", onSelect: vi.fn() }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions for Ada" }));
    expect(screen.getByRole("menuitem", { name: "Reset link" })).toBeDefined();
  });

  test("with one link it is a plain link", () => {
    render(<ActionMenu label="Actions for reef" items={[{ label: "Readings", href: "/readings/" }]} />);
    expect(screen.getByRole("link", { name: "Readings" })).toBeDefined();
  });
});

describe("ActionMenu on a phone", () => {
  afterEach(() => vi.unstubAllGlobals());

  test("opens as a sheet of actions only, named for screen readers", async () => {
    stubPhone();
    const { trigger } = setup();
    await userEvent.click(trigger);
    expect(screen.getByRole("menu", { name: "Meta Ads actions" }).className).toContain("sc-menu--sheet");
    expect(screen.queryByText("Meta Ads actions")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Sync now" }));
  });

  test("runs the chosen action and closes", async () => {
    stubPhone();
    const { trigger, onSync } = setup();
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("menuitem", { name: "Sync now" }));
    expect(onSync).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  test("closes on a tap outside, on the click rather than the press", async () => {
    stubPhone();
    const { trigger } = setup();
    await userEvent.click(trigger);
    const scrim = document.querySelector(".sc-scrim--menu") as HTMLElement;
    fireEvent.pointerDown(scrim);
    expect(screen.queryByRole("menu")).not.toBeNull();
    fireEvent.click(scrim);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});

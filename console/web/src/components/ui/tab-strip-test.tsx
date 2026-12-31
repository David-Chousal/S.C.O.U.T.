import { expect, test } from "vitest";
import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import { TabStrip } from "./tab-strip";

const strip = (current: string) => (
  <TabStrip label="Views">
    {["One", "Two"].map((name) => <button key={name} type="button" role="tab" className="sc-tab" aria-selected={name === current}>{name}</button>)}
    <button type="button" className="sc-tab" disabled>Three</button>
  </TabStrip>
);
const marker = (name: string) => document.querySelector<HTMLElement>(`.sc-tabs__${name}`)!;

/** jsdom's pointer events carry no pointerType. */
function over(element: HTMLElement, pointerType: string) {
  const event = createEvent.pointerOver(element);
  Object.defineProperty(event, "pointerType", { value: pointerType });
  fireEvent(element, event);
}

test("the line sits under the current tab and moves with it", () => {
  const { rerender } = render(strip("One"));
  Object.defineProperty(screen.getByRole("tab", { name: "Two" }), "offsetLeft", { value: 90 });
  expect(marker("line").style.getPropertyValue("--tab-x")).toBe("0px");
  rerender(strip("Two"));
  expect(marker("line").style.getPropertyValue("--tab-x")).toBe("90px");
});

test("the gray box shows under the mouse and goes when it leaves", () => {
  render(strip("One"));
  over(screen.getByRole("tab", { name: "Two" }), "mouse");
  expect(marker("hover").hasAttribute("data-shown")).toBe(true);
  fireEvent.pointerLeave(screen.getByRole("tablist"));
  expect(marker("hover").hasAttribute("data-shown")).toBe(false);
});

test("a tap or a disabled tab leaves no gray box", () => {
  render(strip("One"));
  over(screen.getByRole("tab", { name: "Two" }), "touch");
  over(screen.getByRole("button", { name: "Three" }), "mouse");
  expect(marker("hover").hasAttribute("data-shown")).toBe(false);
});

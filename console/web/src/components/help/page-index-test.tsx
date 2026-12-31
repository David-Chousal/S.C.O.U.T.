import { beforeEach, expect, test } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PageIndex } from "./page-index";

const link = (name: string) => screen.getByRole("link", { name });
const current = () => document.querySelector('[aria-current="location"]')?.textContent;

/** Every section below the reading line but the first, as at the top of the page. */
beforeEach(() => {
  render(<><PageIndex /><section id="flow" /><section id="fred" /><section id="api" /></>);
  ["fred", "api"].forEach((id) => {
    document.getElementById(id)!.getBoundingClientRect = () => ({ top: 900 }) as DOMRect;
  });
  fireEvent.scroll(window);
});

test("the bar moves to the clicked link", () => {
  Object.defineProperty(link("Ask Fred"), "offsetTop", { value: 180 });
  fireEvent.click(link("Ask Fred"));
  expect(document.querySelector<HTMLElement>(".sc-guide__mark")!.style.getPropertyValue("--mark-y")).toBe("180px");
});

test("the clicked link stays marked while the page glides to it", () => {
  fireEvent.click(link("Scripts and notebooks"));
  fireEvent.scroll(window);
  expect(current()).toBe("Scripts and notebooks");
});

test("scrolling by hand after a click marks the section in view again", () => {
  fireEvent.click(link("Scripts and notebooks"));
  fireEvent.wheel(window);
  fireEvent.scroll(window);
  expect(current()).toBe("How readings reach the console");
});

test("a click that opens a new tab leaves the mark alone", () => {
  fireEvent.click(link("Ask Fred"), { metaKey: true });
  expect(current()).toBe("How readings reach the console");
});

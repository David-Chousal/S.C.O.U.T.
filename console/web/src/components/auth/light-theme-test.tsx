import { afterEach, describe, expect, test } from "vitest";
import { render } from "@testing-library/react";
import { LightTheme } from "./light-theme";

const root = document.documentElement;

afterEach(() => root.setAttribute("data-theme", "light"));

describe("LightTheme", () => {
  test("pins a signed-out page to light even when the reader's theme is dark", () => {
    root.setAttribute("data-theme", "dark");
    render(<LightTheme />);
    expect(root.getAttribute("data-theme")).toBe("light");
  });

  test("hands the reader's own theme back on leaving (sign-in → Dashboard)", () => {
    root.setAttribute("data-theme", "dark");
    const { unmount } = render(<LightTheme />);
    unmount();
    expect(root.getAttribute("data-theme")).toBe("dark");
  });

  test("restores a system choice (no attribute) too", () => {
    root.removeAttribute("data-theme");
    const { unmount } = render(<LightTheme />);
    expect(root.getAttribute("data-theme")).toBe("light");
    unmount();
    expect(root.hasAttribute("data-theme")).toBe(false);
  });
});

import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { Terms } from "./terms";

describe("Terms", () => {
  test("is one page with one H1, a date, the contact, and links to the privacy page and back to sign-in", () => {
    render(<Terms />);
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Terms of use"]);
    expect(screen.getByText(/Last updated 10 December 2026/)).toBeDefined();
    expect(screen.getAllByRole("link", { name: "console@scoutscu.com" })[0].getAttribute("href")).toBe("mailto:console@scoutscu.com");
    expect(screen.getByRole("link", { name: "privacy page" }).getAttribute("href")).toBe("/privacy/");
    expect(screen.getByRole("link", { name: /Back to sign in/ }).getAttribute("href")).toBe("/login/");
  });

  test("says what guests may do, that the data is research data, and that Fred can be wrong", () => {
    const { container } = render(<Terms />);
    const text = container.textContent ?? "";
    expect(text).toContain("view only");
    expect(text).toMatch(/not for navigation, safety/);
    expect(text).toMatch(/Fred can be wrong/);
  });
});

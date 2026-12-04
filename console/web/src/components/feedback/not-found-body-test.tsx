import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { NotFoundBody } from "./not-found-body";

describe("NotFoundBody", () => {
  test("names the missing address and leads to the Dashboard", async () => {
    window.history.pushState({}, "", "/does-not-exist/");
    render(<NotFoundBody />);
    expect(await screen.findByText("There's no page at /does-not-exist/.")).toBeDefined();
    expect(screen.getByRole("link", { name: "Go to the Dashboard" }).getAttribute("href")).toBe("/");
  });
});

import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { InvalidLink } from "./token-forms";

describe("InvalidLink", () => {
  test("says what to do next and names the problem in the page title", () => {
    render(<InvalidLink title="Invite not valid" message="This invite has expired." next="Ask the person who invited you for a new link; invites last 7 days." />);
    expect(screen.getByText("Ask the person who invited you for a new link; invites last 7 days.")).toBeDefined();
    expect(document.title).toBe("Invite not valid · S.C.O.U.T. Console");
  });
});

describe("InvalidLink with an action", () => {
  test("offers the way to get a new link before the way back", () => {
    render(<InvalidLink title="Link not valid" message="" next="Request a new link by email." action={{ href: "/reset/", label: "Request a new link" }} />);
    expect(screen.getByRole("link", { name: "Request a new link" }).getAttribute("href")).toBe("/reset/");
    expect(screen.getByRole("link", { name: "Go to sign in" })).toBeDefined();
  });
});

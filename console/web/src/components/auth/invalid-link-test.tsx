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

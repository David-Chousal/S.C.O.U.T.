import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { PrivacyPolicy } from "./privacy-policy";

describe("PrivacyPolicy", () => {
  test("is one page with one H1, a date, and a contact address that is a link", () => {
    render(<PrivacyPolicy />);
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Privacy"]);
    expect(screen.getByText(/Last updated 10 December 2026/)).toBeDefined();
    const contact = screen.getAllByRole("link", { name: "console@scoutscu.com" })[0];
    expect(contact.getAttribute("href")).toBe("mailto:console@scoutscu.com");
  });

  test("names what Google and GitHub are asked for, and the services that handle data", () => {
    const { container } = render(<PrivacyPolicy />);
    const text = container.textContent ?? "";
    for (const fact of ["openid", "email", "profile", "read:user", "user:email", "Cloudflare", "Resend", "Gemini"]) {
      expect(text, fact).toContain(fact);
    }
  });

  test("states the retention the Worker actually applies", () => {
    const { container } = render(<PrivacyPolicy />);
    const text = container.textContent ?? "";
    for (const fact of ["7 days", "10 minutes", "15 minutes", "90 days", "2 days", "35 days"]) {
      expect(text, fact).toContain(fact);
    }
  });

  test("has the Google user data section Google's review looks for", () => {
    render(<PrivacyPolicy />);
    expect(screen.getByRole("heading", { level: 2, name: "Google user data" })).toBeDefined();
    expect(screen.getByRole("link", { name: "Google API Services User Data Policy" }).getAttribute("href"))
      .toBe("https://developers.google.com/terms/api-services-user-data-policy");
    expect(screen.getByText(/including the Limited Use requirements/)).toBeDefined();
    expect(screen.getByRole("link", { name: "Third-party apps and services" }).getAttribute("href"))
      .toBe("https://myaccount.google.com/connections");
    expect(screen.getByText(/not used to develop or train AI models/)).toBeDefined();
  });

  test("leads back to sign-in", () => {
    render(<PrivacyPolicy />);
    expect(screen.getByRole("link", { name: /Back to sign in/ }).getAttribute("href")).toBe("/login/");
  });
});

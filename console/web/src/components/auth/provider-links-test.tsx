import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { api } from "@/lib/api/client";
import { ProviderLinks } from "./provider-links";

afterEach(() => vi.restoreAllMocks());

describe("ProviderLinks", () => {
  test("shows nothing when no provider is set up", async () => {
    vi.spyOn(api, "providers").mockResolvedValue({ github: false, google: false });
    const { container } = render(<ProviderLinks />);
    await vi.waitFor(() => expect(api.providers).toHaveBeenCalled());
    expect(container.innerHTML).toBe("");
  });

  test("with both, Google comes first, each key shows its mark, and the email divider follows", async () => {
    vi.spyOn(api, "providers").mockResolvedValue({ github: true, google: true });
    const { container } = render(<ProviderLinks />);
    const google = await screen.findByRole("link", { name: "Continue with Google" });
    const github = screen.getByRole("link", { name: "Continue with GitHub" });
    expect(google.getAttribute("href")).toBe("/auth/google");
    expect(github.getAttribute("href")).toBe("/auth/github");
    expect(google.compareDocumentPosition(github) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(google.textContent).toBe("Google");
    expect(google.querySelector("svg[data-mark=google]")).not.toBeNull();
    expect(github.querySelector("svg[data-mark=github]")).not.toBeNull();
    expect(container.querySelector(".sc-providers")!.getAttribute("data-count")).toBe("2");
    expect(screen.getByText("or continue with email")).toBeDefined();
  });

  test("with one, its key spells out the whole action", async () => {
    vi.spyOn(api, "providers").mockResolvedValue({ github: false, google: true });
    render(<ProviderLinks />);
    const google = await screen.findByRole("link", { name: "Continue with Google" });
    expect(google.textContent).toBe("Continue with Google");
    expect(screen.queryByRole("link", { name: /GitHub/ })).toBeNull();
  });

  test("carries an invite through to the provider", async () => {
    vi.spyOn(api, "providers").mockResolvedValue({ github: true, google: false });
    render(<ProviderLinks invite="inv a&b" />);
    const github = await screen.findByRole("link", { name: "Continue with GitHub" });
    expect(github.getAttribute("href")).toBe("/auth/github?invite=inv%20a%26b");
  });
});

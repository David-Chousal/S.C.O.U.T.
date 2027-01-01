import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import spec from "../../../../worker/openapi.json";
import { api } from "@/lib/api/client";
import { operationGroups, type ApiSpec } from "@/lib/developer/spec";
import { ReferenceTab } from "./reference-tab";

const SPEC = spec as unknown as ApiSpec;

afterEach(() => vi.restoreAllMocks());

describe("ReferenceTab", () => {
  test("lists every endpoint in the served openapi.json", async () => {
    vi.spyOn(api, "openapi").mockResolvedValue(SPEC);
    const { container } = render(<ReferenceTab />);
    await screen.findByRole("heading", { name: "API reference" });
    const count = Object.values(SPEC.paths).reduce((n, methods) => n + Object.keys(methods).length, 0);
    expect(container.querySelectorAll("details").length).toBe(count);
    expect(operationGroups(SPEC).every((group) => group.name)).toBe(true);
  });

  test("names in a description are code, not backticks", async () => {
    vi.spyOn(api, "openapi").mockResolvedValue(SPEC);
    const { container } = render(<ReferenceTab />);
    await screen.findByRole("heading", { name: "API reference" });
    expect(container.textContent).not.toContain("`");
  });

  test("links the OpenAPI file", async () => {
    vi.spyOn(api, "openapi").mockResolvedValue(SPEC);
    render(<ReferenceTab />);
    expect((await screen.findByRole("link", { name: "openapi.json" })).getAttribute("href")).toBe("/api/v1/openapi.json");
  });
});

import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { api } from "@/lib/api/client";
import type { Fleet } from "@/lib/api/types";
import { StartTab } from "./start-tab";

const BUOYS = [{ buoy_id: 1, label: "Reef north" }, { buoy_id: 2, label: "Reef south" }];

function renderTab(buoys: object[] = BUOYS) {
  vi.spyOn(api, "fleet").mockResolvedValue({ buoys } as unknown as Fleet);
  render(<StartTab onTokens={vi.fn()} />);
}

afterEach(() => vi.restoreAllMocks());

describe("StartTab", () => {
  test("the script follows the buoy and the language, and never holds a token", async () => {
    renderTab();
    expect(await screen.findByText(/buoys\/1\/readings/)).toBeDefined();
    await userEvent.click(screen.getByRole("button", { name: "Buoy" }));
    await userEvent.click(screen.getByRole("option", { name: "Reef south" }));
    await userEvent.click(screen.getByRole("radio", { name: "Python" }));
    const code = screen.getByText(/import requests/).textContent ?? "";
    expect(code).toContain("/api/v1/buoys/2/readings");
    expect(code).toContain("SCOUT_TOKEN");
    expect(code).not.toContain("sct_");
  });

  test("Run shows the real reply, and changing the request clears it", async () => {
    vi.spyOn(api, "tryRest").mockResolvedValue({ status: 200, body: '{"ok":true,"readings":[]}', ms: 12 });
    renderTab();
    await userEvent.click(await screen.findByRole("button", { name: "Run" }));
    expect(vi.mocked(api.tryRest).mock.calls[0][0]).toMatch(/^\/buoys\/1\/readings\?from=.+&to=.+&limit=3$/);
    expect((await screen.findByLabelText("Reply")).textContent).toContain('"readings": []');
    expect(screen.getByText("200 OK")).toBeDefined();
    await userEvent.click(screen.getByRole("button", { name: "Buoy" }));
    await userEvent.click(screen.getByRole("option", { name: "Reef south" }));
    expect(screen.queryByLabelText("Reply")).toBeNull();
  });

  test("an unreachable console is said in words", async () => {
    vi.spyOn(api, "tryRest").mockRejectedValue(new Error("Can't reach the console."));
    renderTab();
    await userEvent.click(await screen.findByRole("button", { name: "Run" }));
    expect(await screen.findByText(/Can't reach the console/)).toBeDefined();
  });

  test("with no buoys it says what to wait for", async () => {
    renderTab([]);
    expect(await screen.findByText("No buoys yet")).toBeDefined();
  });
});

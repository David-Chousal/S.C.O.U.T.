import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { Problem, Role, Session } from "@/lib/api/types";
import { SessionContext } from "@/lib/session";
import { OpenProblems } from "./open-problems";

const HUMID: Problem = { key: "buoy:1:HUMIDITY_HIGH", kind: "flag", flag: "HUMIDITY_HIGH", buoy_id: 1, name: "Reef north", since: Date.now() - 3 * 3600e3, claim: null };
const PIER: Problem = { key: "station:d1:offline", kind: "station", flag: null, buoy_id: null, name: "Pier", since: Date.now() - 5 * 3600e3, claim: null };

function open(problems: Problem[], role: Role = "member") {
  const read = vi.spyOn(api, "problems").mockResolvedValue({ problems });
  const session: Session = { csrf: "t", user: { id: "u", email: "u@scout.test", name: "U", role, hasPassword: true, github: false, google: false, selfSignup: false } };
  render(<SessionContext value={session}><Toaster><OpenProblems /></Toaster></SessionContext>);
  return read;
}

afterEach(() => vi.restoreAllMocks());

describe("OpenProblems", () => {
  test("says what is wrong, where, and links to it", async () => {
    open([PIER, HUMID]);
    expect(await screen.findByText("Shore station offline")).toBeDefined();
    expect(screen.getByRole("link", { name: "Pier" }).getAttribute("href")).toMatch(/^\/stations/);
    expect(screen.getByText("Housing humidity high")).toBeDefined();
    expect(screen.getByRole("link", { name: "Reef north" }).getAttribute("href")).toMatch(/^\/fleet\/?\?buoy=1$/);
    expect(screen.getByText("first seen 3 hours ago")).toBeDefined();
  });

  test("with nothing wrong there is no list", async () => {
    const read = open([]);
    await waitFor(() => expect(read).toHaveBeenCalled());
    expect(screen.queryByText("Open problems")).toBeNull();
  });

  test("taking one on tells the console and reads the list again", async () => {
    const claim = vi.spyOn(api, "claimProblem").mockResolvedValue({ ok: true });
    const read = open([HUMID]);
    await userEvent.click(await screen.findByRole("button", { name: /^I'm on it/ }));
    expect(claim).toHaveBeenCalledWith(HUMID.key);
    await waitFor(() => expect(read).toHaveBeenCalledTimes(2));
  });

  test("shows who is on it: yours can be let go, someone else's taken over", async () => {
    const release = vi.spyOn(api, "releaseProblem").mockRejectedValue(new Error("Someone else is on that one now."));
    open([{ ...HUMID, claim: { name: "U", mine: true, at: 1 } }, { ...PIER, claim: { name: "John", mine: false, at: 1 } }]);
    expect(await screen.findByText("John is on it")).toBeDefined();
    expect(screen.getByRole("button", { name: /^Take over/ })).toBeDefined();
    await userEvent.click(screen.getByRole("button", { name: /^Let go/ }));
    expect(release).toHaveBeenCalledWith(HUMID.key);
    expect(await screen.findByText("Someone else is on that one now.")).toBeDefined();
  });

  test("a guest reads the list but cannot take one on", async () => {
    const claim = vi.spyOn(api, "claimProblem");
    open([HUMID], "guest");
    await userEvent.click(await screen.findByRole("button", { name: /^I'm on it/ }));
    expect(claim).not.toHaveBeenCalled();
  });
});

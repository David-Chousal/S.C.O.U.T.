import { afterEach, describe, expect, test } from "vitest";
import type { Session } from "@/lib/api/types";
import { cachedSession, forgetSession, rememberSession } from "./session-cache";

const SESSION = { user: { id: "u1", email: "a@scout.test", name: "Ada", role: "member" }, csrf: "x" } as unknown as Session;

afterEach(() => forgetSession());

describe("session cache (D14)", () => {
  test("a remembered session survives a full page load, in this tab only", () => {
    rememberSession(SESSION);
    expect(JSON.parse(sessionStorage.getItem("scout-console-session") ?? "null")).toEqual(SESSION);
    expect(cachedSession()).toEqual(SESSION);
  });

  test("the same snapshot comes back each time, as useSyncExternalStore needs", () => {
    rememberSession(SESSION);
    expect(cachedSession()).toBe(cachedSession());
  });

  test("signing out forgets it everywhere", () => {
    rememberSession(SESSION);
    forgetSession();
    expect(sessionStorage.getItem("scout-console-session")).toBeNull();
    expect(cachedSession()).toBeNull();
  });
});

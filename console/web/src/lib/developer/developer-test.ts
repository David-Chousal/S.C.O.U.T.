import { describe, expect, test } from "vitest";
import spec from "../../../../worker/openapi.json";
import { backupTime, isOverdue } from "./backup";
import { LANGUAGES, snippet } from "./snippets";
import { curlFor, operationGroups, type ApiSpec } from "./spec";
import { daysLeft, tokenState } from "./token-state";

const DAY = 86400000;
const operations = operationGroups(spec as unknown as ApiSpec).flatMap((group) => group.operations);
const find = (id: string) => operations.find((operation) => operation.id === id)!;

describe("token state", () => {
  test("a token in its last week expires soon", () => {
    expect(tokenState({ expires_at: 7 * DAY, revoked_at: null }, 0)).toBe("soon");
    expect(tokenState({ expires_at: 8 * DAY, revoked_at: null }, 0)).toBe("active");
    expect(tokenState({ expires_at: null, revoked_at: null }, 0)).toBe("active");
    expect(tokenState({ expires_at: 5, revoked_at: null }, 5)).toBe("expired");
    expect(tokenState({ expires_at: 5, revoked_at: 1 }, 0)).toBe("revoked");
  });

  test("never says 0 days while the token still works", () => expect(daysLeft(1000, 0)).toBe(1));
});

describe("snippets", () => {
  test.each(LANGUAGES)("$label reads the token from SCOUT_TOKEN and names the range", ({ value }) => {
    const text = snippet(value, { origin: "https://c.test", buoyId: 4, from: "2026-10-30T00:00:00Z", to: "2026-10-31T00:00:00Z" });
    for (const part of ["SCOUT_TOKEN", "https://c.test/api/v1/buoys/4/readings", "2026-10-30T00:00:00Z", "2026-10-31T00:00:00Z"]) expect(text).toContain(part);
  });
});

describe("the API reference", () => {
  test("the scope is not repeated in the description", () => {
    for (const operation of operations) expect(operation.about).not.toMatch(/^Scope|token's owner/);
  });

  test("a write's curl carries its example body", () => {
    expect(curlFor(find("post-/buoys/{buoy_id}/tx-count"), "https://c.test"))
      .toBe(`curl -X POST -H "Authorization: Bearer $SCOUT_TOKEN" -H "Content-Type: application/json" -d '{"tx_count":2}' https://c.test/api/v1/buoys/1/tx-count`);
  });

  test("a POST with no body still sends a length, which the API needs", () => {
    expect(curlFor(find("post-/firmware/{job_id}/cancel"), "https://c.test")).toContain("-d ''");
  });
});

describe("backups", () => {
  test("one is overdue two hours after the next should have run", () => {
    const at = backupTime("backups/2026-10-31.sql.gz")!;
    expect(new Date(at).toISOString()).toBe("2026-10-31T10:30:00.000Z");
    expect(isOverdue(at, at + 25 * DAY / 24)).toBe(false);
    expect(isOverdue(at, at + 27 * DAY / 24)).toBe(true);
    expect(backupTime("reports/x.csv")).toBeNull();
  });
});

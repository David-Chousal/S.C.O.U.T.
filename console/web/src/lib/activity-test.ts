import { describe, expect, test } from "vitest";
import type { AuditEntry } from "./api/types";
import { dayHeading, groupByDay, kindOf, sentence, filterPeople } from "./activity";

const NOW = Date.UTC(2026, 11, 4, 18);
const entry = (over: Partial<AuditEntry>): AuditEntry => ({ id: 1, at: NOW, actor_label: "David", action: "buoy.rename", target: "1", before_json: null, after_json: null, ...over });

describe("sentence", () => {
  test("reads as a past-tense sentence with the actor and the target", () => {
    expect(sentence(entry({}))).toBe("David renamed Buoy 1");
    expect(sentence(entry({ action: "device.create", target: "shore-1" }))).toBe("David made a station token for shore-1");
    expect(sentence(entry({ action: "report.create", target: "x" }))).toBe("David made a CSV report");
  });

  test("names the person by their current name when the row has one, not the label it kept (DV2)", () => {
    expect(sentence(entry({ actor_label: "d•••@scout.test", actor_name: "David Chousal" }))).toBe("David Chousal renamed Buoy 1");
  });

  test("never shows a raw action key, even for one nobody mapped", () => {
    expect(sentence(entry({ action: "report_image.upload", target: "a" }))).toBe("David uploaded a report image");
    expect(sentence(entry({ action: "widget.frob", target: "a" }))).toBe("David changed widget a");
  });
});

describe("kindOf", () => {
  test("sorts actions into the filter's kinds", () => {
    expect(kindOf("buoy.settings")).toBe("buoys");
    expect(kindOf("device.revoke")).toBe("stations");
    expect(kindOf("invite.create")).toBe("team");
    expect(kindOf("user.guest_signup")).toBe("signins");
    expect(kindOf("report_report.create")).toBe("reports");
  });
});

describe("days", () => {
  test("headings are Today, Yesterday, then the weekday and date", () => {
    expect(dayHeading(NOW, NOW)).toBe("Today");
    expect(dayHeading(NOW - 86400000, NOW)).toBe("Yesterday");
    expect(dayHeading(Date.UTC(2026, 10, 19, 6), NOW)).toBe("Thu 19 Nov");
  });

  test("groups newest first, one group per UTC day", () => {
    const groups = groupByDay([entry({ id: 1, at: NOW }), entry({ id: 2, at: NOW - 3600000 }), entry({ id: 3, at: NOW - 86400000 })], NOW);
    expect(groups.map((g) => [g.heading, g.entries.length])).toEqual([["Today", 2], ["Yesterday", 1]]);
  });
});

describe("filterPeople", () => {
  const e = (over: Partial<AuditEntry>) => entry({ action: "buoy.rename", ...over });
  test("leaves guests out, and lists only people whose entries are shown", () => {
    const entries = [
      e({ actor_name: "Ada", actor_role: "admin" }),
      e({ actor_name: "Vic", actor_role: "guest" }),
      e({ actor_name: "Sam", actor_role: "member", action: "user.link" }),
    ];
    expect(filterPeople(entries, false)).toEqual(["Ada"]);
    expect(filterPeople(entries, true)).toEqual(["Ada", "Sam"]);
  });
});

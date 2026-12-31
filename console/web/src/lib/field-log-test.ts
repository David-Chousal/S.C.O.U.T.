import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import type { FieldLogEntry } from "./api/types";
import { changeLines } from "./audit-format";
import { FIELD_LOG_KINDS, fromLocalInput, marksFor, marksNear, toLocalInput } from "./field-log";

const entry = (id: string, buoy: number, at: number): FieldLogEntry =>
  ({ id, buoy_id: buoy, kind: "cleaned", happened_at: at, note: "", author: "John", photos: [], created_at: at, updated_at: at });
const BUOYS = [{ buoy_id: 1, label: "Reef north" }];

test("the form offers exactly the kinds the Worker accepts", () => {
  const source = readFileSync("../worker/field-log.js", "utf8");
  const list = /FIELD_LOG_KINDS = \[([^\]]+)\]/.exec(source)?.[1] ?? "";
  expect([...list.matchAll(/"(\w+)"/g)].map((m) => m[1]).sort()).toEqual([...FIELD_LOG_KINDS].sort());
});

test("a time survives the trip through the date field, to the minute", () => {
  const at = Date.parse("2027-01-18T20:14:00Z");
  expect(fromLocalInput(toLocalInput(at))).toBe(at);
  expect(fromLocalInput("")).toBeNull();
});

describe("marks", () => {
  test("only the charted buoys' entries inside the charted time, oldest first", () => {
    const entries = [entry("late", 1, 90), entry("early", 1, 20), entry("other buoy", 2, 50), entry("before", 1, 5), entry("after", 1, 120)];
    expect(marksFor(entries, { buoys: BUOYS, from: 10, to: 100 }).map((m) => m.id)).toEqual(["early", "late"]);
  });

  test("the pointer names a mark only when it is on it", () => {
    const marks = marksFor([entry("a", 1, 500)], { buoys: BUOYS, from: 0, to: 1000 });
    expect(marksNear(marks, 508, 1000).map((m) => m.text)).toEqual(["Reef north: Cleaned"]);
    expect(marksNear(marks, 520, 1000)).toEqual([]);
  });
});

test("Activity names the kind of work and leaves out an empty note", () => {
  expect(changeLines({ before_json: null, after_json: '{"work":"sd_swapped","done":"2027-01-18 20:14 UTC"}' }))
    .toEqual(["Work: SD card swapped", "Done: 2027-01-18 20:14 UTC"]);
  expect(changeLines({ before_json: '{"work":"cleaned","note":""}', after_json: '{"work":"cleaned","note":"Algae"}' })).toEqual(["Note: nothing → Algae"]);
});

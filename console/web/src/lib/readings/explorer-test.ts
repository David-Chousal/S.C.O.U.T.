import { describe, expect, test } from "vitest";
import type { Reading } from "@/lib/api/types";
import { mergePage, olderBound, qcMarks, readingsCsv } from "./explorer";

const row = (hour: number, temp: string, extra: Partial<Reading> = {}): Reading => ({
  buoy_id: "SCOUT-01", record_seq: String(hour), timestamp_utc: `2026-11-18T${String(hour).padStart(2, "0")}:10:00Z`, temp_c: temp, flags: "", ...extra,
});

describe("paging", () => {
  test("the next page ends a second before the oldest row shown", () => {
    expect(olderBound([row(9, "26"), row(3, "26")])).toBe("2026-11-18T03:09:59Z");
  });
  test("a new page joins the rows newest first, without repeats", () => {
    const merged = mergePage([row(9, "26"), row(5, "26")], [row(5, "26"), row(2, "25")]);
    expect(merged.map((r) => r.record_seq)).toEqual(["9", "5", "2"]);
  });
});

describe("readingsCsv", () => {
  test("writes a header and one line per reading, oldest first, in ISO time", () => {
    expect(readingsCsv([row(9, "26.4"), row(3, "26.1")], ["temp_c"])).toBe(
      "timestamp_utc,record_seq,temp_c,flags\r\n2026-11-18T03:10:00Z,3,26.1,\r\n2026-11-18T09:10:00Z,9,26.4,\r\n");
  });
  test("quotes a value holding a comma or a quote", () => {
    expect(readingsCsv([row(1, "26", { flags: 'A,"B"' })], ["temp_c"])).toContain('"A,""B"""');
  });
});

describe("qcMarks", () => {
  test("marks a value outside the sensor's range as a fail, and leaves good values unmarked", () => {
    const marks = qcMarks([row(3, "26.1"), row(2, "150")], ["temp_c"]);
    expect(marks.get("2026-11-18T02:10:00Z|2")?.temp_c?.code).toBe(4);
    expect(marks.get("2026-11-18T03:10:00Z|3")?.temp_c).toBeUndefined();
  });
});

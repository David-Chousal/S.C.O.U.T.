import { expect, test } from "vitest";
import { delivery } from "./metrics";

test("readings that came only from an SD card do not count as delivered packets", () => {
  const row = (seq: number, source: string) => ({ record_seq: String(seq), timestamp_utc: `2026-12-01T0${seq}:00:00Z`, source });
  const day = delivery([row(0, "radio"), row(1, "card"), row(2, "card")], { tx_count_reported: 3 }, 0, 24 * 3600 * 1000);
  expect([day.received, day.expected]).toEqual([1, 3]);
});

import { afterEach, describe, expect, test, vi } from "vitest";
import { api } from "@/lib/api/client";
import { parseCard } from "./parse";
import { BATCH_ROWS, sendCard } from "./send";

const HEADER = "schema_version,buoy_id,timestamp_utc,record_seq,temp_c,turbidity_adc,turbidity_v,turbidity_fau,battery_v,uptime_s,audio_file,flags,soh,fw_version";
const line = (time: string, seq: number, buoy = "SCOUT-01", extra = "") => `1,${buoy},${time},${seq},25.3,812,0.654,,3.91,60,,,,0.2.0${extra}`;

afterEach(() => vi.restoreAllMocks());

describe("parseCard", () => {
  test("reads this buoy's rows across files, and their span", () => {
    const card = parseCard([`${HEADER}\r\n${line("2026-12-02T00:00:00Z", 1)}\r\n`, `\uFEFF${HEADER}\n${line("2026-12-01T00:00:00Z", 0)}\n`], 1);
    expect(card.rows.map((r) => r[3])).toEqual(["1", "0"]);
    expect(card.span).toEqual({ from: "2026-12-01T00:00:00Z", to: "2026-12-02T00:00:00Z" });
    expect(card.broken).toBe(0);
  });

  test("a row longer than its header, written after a firmware update that day, is kept", () => {
    expect(parseCard([`${HEADER}\n${line("2026-12-01T00:00:00Z", 0, "SCOUT-01", ",24.5,41.2")}`], 1).rows[0]).toHaveLength(16);
  });

  test("a line cut short, or a file that is not a card's, counts as broken", () => {
    const card = parseCard([`${HEADER}\n1,SCOUT-01,2026-12-01T00:0\0\0\n`, "name,phone\nSam,1"], 1);
    expect([card.rows.length, card.broken, card.span]).toEqual([0, 3, null]);
  });

  test("another buoy's rows are counted, not taken", () => {
    const card = parseCard([`${line("2026-12-01T00:00:00Z", 0, "SCOUT-02")}\n${line("2026-12-01T00:00:00Z", 0)}`], 1);
    expect([card.rows.length, [...card.others]]).toEqual([1, [[2, 1]]]);
  });
});

test("sendCard adds up its batches and says how far it is", async () => {
  const send = vi.spyOn(api, "importCard").mockResolvedValue({ added: 2, completed: 1, unchanged: 0, skipped: 0 });
  const progress = vi.fn();
  const counts = await sendCard(1, Array.from({ length: BATCH_ROWS + 1 }, () => ["x"]), true, progress);
  expect(counts).toEqual({ added: 4, completed: 2, unchanged: 0, skipped: 0 });
  expect(send.mock.calls.map(([buoy, rows, preview]) => [buoy, rows.length, preview])).toEqual([[1, BATCH_ROWS, true], [1, 1, true]]);
  expect(progress.mock.calls).toEqual([[BATCH_ROWS], [BATCH_ROWS + 1]]);
});

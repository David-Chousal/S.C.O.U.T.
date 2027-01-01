import { describe, expect, test } from "vitest";
import firmware from "../../../../worker/buoy-config.json";
import type { RemoteSetting } from "@/lib/api/types";
import { changedKeys, groupSettings, sendTimes } from "./remote-settings";
import { display, optionsOf } from "./remote-setting-row";

const REMOTE = firmware.remote as RemoteSetting[];
const spec = (key: string) => REMOTE.find((s) => s.key === key)!;

describe("remote settings helpers", () => {
  test("small ranges list every value; wide ones get a number field", () => {
    expect(optionsOf(spec("slot_phase_h"))).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(optionsOf(spec("audio_clip_s"))).toEqual([0, 15, 30, 60]);
    expect(optionsOf(spec("conserve_mv"))).toBeNull();
  });

  test("values read as words, and battery thresholds as volts", () => {
    expect(display(spec("conserve_mv"), 3200)).toBe("3.20 V");
    expect(display(spec("conserve_every"), 3)).toBe("Every 3rd packet");
    expect(display(spec("slot_phase_h"), 0)).toBe("No shift");
    expect(display(spec("audio_clip_s"), 0)).toBe("Off");
  });

  test("every setting is in exactly one group, and an unknown one still shows", () => {
    const added = { ...spec("humidity_alert_pct"), id: 99, key: "new_setting" };
    const keys = groupSettings([...REMOTE, added]).flatMap((group) => group.specs.map((s) => s.key));
    expect(keys.toSorted()).toEqual([...REMOTE.map((s) => s.key), "new_setting"].toSorted());
  });

  test("changed keys compare against what the buoy is asked to run", () => {
    const wanted = REMOTE.map((s) => s.default);
    const form = Object.fromEntries(REMOTE.map((s) => [s.key, s.default]));
    expect(changedKeys(REMOTE, wanted, form)).toEqual([]);
    expect(changedKeys(REMOTE, wanted, { ...form, tx_count: 1 })).toEqual(["tx_count"]);
  });

  test("send times follow the count and the slot phase", () => {
    const base = [600, 29400, 58200];
    expect(sendTimes(base, 3, 0)).toBe("00:10, 08:10 and 16:10 UTC");
    expect(sendTimes(base, 2, 0)).toBe("00:10 and 16:10 UTC");
    expect(sendTimes(base, 1, 7)).toBe("07:10 UTC");
  });
});

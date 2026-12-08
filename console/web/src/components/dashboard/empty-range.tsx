import type { Buoy } from "@/lib/api/types";
import { lastHeard, proseTime } from "@/lib/format";
import { phraseIn } from "@/lib/dashboard/range";

interface EmptyRangeProps {
  /** What is missing, as a plural noun: "readings", "water temperature readings". */
  what: string;
  phrase: string;
  allHistory: boolean;
  buoys: Pick<Buoy, "clock_lost" | "reported_at" | "last_seen_at">[];
  now: number;
}

/** An empty time range says what is missing, when the last reading came, and how to see it
 * (audit 1, D2 and RP3), instead of a bare "No readings" that reads like a fault. */
export function EmptyRange({ what, phrase, allHistory, buoys, now }: EmptyRangeProps) {
  const last = Math.max(0, ...buoys.map((b) => lastHeard(b) ?? 0));
  if (allHistory || last === 0) return <p className="sc-help">No {what} have arrived yet.</p>;
  return (
    <p className="sc-help">
      No {what} {phraseIn(phrase)}. Last reading {proseTime(last, now)}. <a className="sc-link" href="?range=all">Show all history</a>
    </p>
  );
}

// Fred's opening prompts come from the fleet as it stands, not a fixed list (audit 1, FR2).

const HOUR = 3600 * 1000;
/** As Fleet judges it: late past two missed slots, silent past a day and a bit. */
const LATE = 9 * HOUR;
const SILENT = 26 * HOUR;

const GENERAL = ["Which buoys missed a transmission today?", "Why can't we send audio over LoRa?", "What does Pending mean on Settings?"];

export interface SuggestionBuoy { label: string; heard: number | null }

function lead(buoys: readonly SuggestionBuoy[], now: number): string | null {
  const age = (b: SuggestionBuoy) => (b.heard === null ? Infinity : now - b.heard);
  const oldest = [...buoys].sort((a, b) => age(b) - age(a))[0];
  if (!oldest) return null;
  if (age(oldest) > SILENT) return `Why is ${oldest.label} silent?`;
  if (age(oldest) > LATE) return `When did ${oldest.label} last report?`;
  return `How is ${oldest.label}'s water temperature trending?`;
}

/** Three prompts: one about the fleet's most pressing buoy, then the general ones. */
export function fredSuggestions(buoys: readonly SuggestionBuoy[], now: number): string[] {
  const first = lead(buoys, now);
  return (first ? [first, ...GENERAL] : GENERAL).slice(0, 3);
}

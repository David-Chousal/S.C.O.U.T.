import { api } from "@/lib/api/client";
import type { CardCounts } from "@/lib/api/types";

/** Rows in one request; the Worker takes at most 500 (worker/card-import.js). */
export const BATCH_ROWS = 400;
export const NO_COUNTS: CardCounts = { added: 0, completed: 0, unchanged: 0, skipped: 0 };

const sum = (a: CardCounts, b: CardCounts): CardCounts => ({
  added: a.added + b.added, completed: a.completed + b.completed, unchanged: a.unchanged + b.unchanged, skipped: a.skipped + b.skipped,
});

/** Sends the card's rows a batch at a time. With `preview` nothing is stored; the counts say what
 * would be. A batch that fails throws, and the ones before it stay: importing again carries on. */
export async function sendCard(buoyId: number, rows: readonly string[][], preview: boolean, onSent: (rows: number) => void): Promise<CardCounts> {
  let counts = NO_COUNTS;
  for (let from = 0; from < rows.length; from += BATCH_ROWS) {
    const batch = rows.slice(from, from + BATCH_ROWS);
    counts = sum(counts, await api.importCard(buoyId, batch, preview));
    onSent(from + batch.length);
  }
  return counts;
}

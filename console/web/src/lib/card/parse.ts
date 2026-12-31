// Reading a buoy's SD card in the browser: the daily CSV files under /DATA/ (data-schema.md) become
// rows for the Worker to merge (worker/card-import.js), which checks every one again.

/** How many columns a row has in each schema version, v1 to v5. Columns are only ever added at the
 * end, so a row's length says how to read it, even in a file whose header an update left behind. */
const WIDTHS: readonly number[] = [14, 16, 23, 24, 25];
const BUOY = 1;
const TIME = 2;
const BUOY_LABEL = /^SCOUT-(\d{1,5})$/;
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

export interface CardRows {
  /** This buoy's rows, in file order, each its cells in schema order. */
  rows: string[][];
  /** Rows of other buoys, by buoy number. */
  others: Map<number, number>;
  /** Lines that are not a whole reading, such as one cut short when the power went. */
  broken: number;
  /** The first and last time among this buoy's rows, or null without one. */
  span: { from: string; to: string } | null;
}

/** Every reading in the card's files, sorted into this buoy's and other buoys'. */
export function parseCard(files: readonly string[], buoyId: number): CardRows {
  const rows: string[][] = [];
  const others = new Map<number, number>();
  let broken = 0;
  for (const line of files.flatMap((text) => text.split(/\r?\n/))) {
    // A file cut off by a power loss can end in NUL bytes.
    const cells = line.replaceAll("\0", "").split(",").map((cell) => cell.trim());
    if (cells.every((cell) => cell === "") || cells[0].replace(/^\uFEFF/, "") === "schema_version") continue;
    const buoy = WIDTHS.includes(cells.length) && TIMESTAMP.test(cells[TIME]) ? BUOY_LABEL.exec(cells[BUOY]) : null;
    if (!buoy) broken += 1;
    else if (Number(buoy[1]) === buoyId) rows.push(cells);
    else others.set(Number(buoy[1]), (others.get(Number(buoy[1])) ?? 0) + 1);
  }
  const times = rows.map((cells) => cells[TIME]).sort();
  return { rows, others, broken, span: times.length ? { from: times[0], to: times[times.length - 1] } : null };
}

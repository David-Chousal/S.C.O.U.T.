// Column sorting for the console's tables (audit 2, P2-50).

export type SortDir = "ascending" | "descending";
export interface Sort { key: string; dir: SortDir }

const isBlank = (value: string) => value.trim() === "" || value === "—";

function compare(a: string, b: string): number {
  const [x, y] = [Number(a), Number(b)];
  if (Number.isFinite(x) && Number.isFinite(y)) return x - y;
  return a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });
}

/** The rows in a new array, sorted by one column; blank cells stay at the bottom either way. */
export function sortRows<T>(rows: readonly T[], sort: Sort, valueOf: (row: T, key: string) => string): T[] {
  const sign = sort.dir === "ascending" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const [x, y] = [valueOf(a, sort.key) ?? "", valueOf(b, sort.key) ?? ""];
    if (isBlank(x) || isBlank(y)) return Number(isBlank(x)) - Number(isBlank(y));
    return sign * compare(x, y);
  });
}

/** Clicking a column: the same one flips, a new one starts in its natural direction. */
export function nextSort(current: Sort, key: string, first: SortDir = "ascending"): Sort {
  if (current.key !== key) return { key, dir: first };
  return { key, dir: current.dir === "ascending" ? "descending" : "ascending" };
}

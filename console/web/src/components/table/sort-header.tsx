import type { ReactNode } from "react";
import type { Sort } from "@/lib/table-sort";

interface SortHeaderProps {
  column: string;
  sort: Sort;
  onSort: (column: string) => void;
  numeric?: boolean;
  children: ReactNode;
}

/** A column header that sorts its table; only the sorted column carries aria-sort. */
export function SortHeader({ column, sort, onSort, numeric, children }: SortHeaderProps) {
  const active = sort.key === column;
  return (
    <th scope="col" className={numeric ? "n" : undefined} aria-sort={active ? sort.dir : undefined}>
      <button type="button" onClick={() => onSort(column)}>
        {children}
        <span className="sc-sort-mark" aria-hidden="true">{active ? (sort.dir === "ascending" ? " ↑" : " ↓") : ""}</span>
      </button>
    </th>
  );
}

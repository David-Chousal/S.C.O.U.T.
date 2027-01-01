"use client";

import { useState, type ReactNode } from "react";
import { Pager } from "./pager";

/** Rows per page every table offers; the first is the default (decided 2026-12-09). */
export const PAGE_SIZES = [20, 50, 100] as const;

interface PagesOptions {
  /** Changing it (a new sort or filter) returns to the first page. */
  resetKey?: string;
  /** More rows exist past the last loaded page; Next asks for them through onMore. */
  hasMore?: boolean;
  onMore?: () => Promise<void>;
  busy?: boolean;
}

export interface Pages<T> {
  rows: T[];
  first: number;
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
  hasMore: boolean;
  busy: boolean;
  goTo: (page: number) => void;
  setPageSize: (size: number) => void;
}

/** One page of rows, and the state the table's pager shows. */
export function usePages<T>(all: readonly T[], { resetKey = "", hasMore = false, onMore, busy = false }: PagesOptions = {}): Pages<T> {
  const [state, setState] = useState({ key: resetKey, page: 0 });
  const [pageSize, setSize] = useState<number>(PAGE_SIZES[0]);
  const pageCount = Math.max(1, Math.ceil(all.length / pageSize));
  const page = state.key === resetKey ? Math.min(state.page, pageCount - 1) : 0;
  const first = page * pageSize;
  async function goTo(next: number) {
    if (next >= pageCount && onMore) await onMore();
    setState({ key: resetKey, page: next });
  }
  return {
    rows: all.slice(first, first + pageSize), first, total: all.length, page, pageCount, pageSize, hasMore, busy,
    goTo: (next) => void goTo(next),
    setPageSize: (size) => { setSize(size); setState({ key: resetKey, page: 0 }); },
  };
}

interface PagedTableProps<T> {
  pages: Pages<T>;
  /** Plural, as the count reads: "readings", "buoys". */
  noun: string;
  children: ReactNode;
}

/** The standard frame for every console table (decided 2026-12-09): an outline that stays whole,
 * a set height the table scrolls inside with its header pinned, and the pager bar below. */
export function PagedTable<T>({ pages, noun, children }: PagedTableProps<T>) {
  const total = `${pages.total}${pages.hasMore ? "+" : ""}`;
  const summary = pages.busy ? `Loading more ${noun}…`
    : pages.total === 0 ? `No ${noun}` : `${pages.first + 1}–${pages.first + pages.rows.length} of ${total} ${noun}`;
  return (
    <div className="sc-table-frame">
      <div className="sc-table-wrap sc-table-wrap--capped">{children}</div>
      <Pager label={`${noun[0].toUpperCase()}${noun.slice(1)} pages`} total={pages.total} page={pages.page} pageCount={pages.pageCount}
        hasMore={pages.hasMore} busy={pages.busy} onPage={pages.goTo} pageSize={pages.pageSize} pageSizes={PAGE_SIZES}
        onPageSize={pages.setPageSize} summary={summary} />
    </div>
  );
}

interface PagedRowsProps<T> extends PagesOptions {
  rows: readonly T[];
  noun: string;
  /** The table, given only this page's rows. */
  children: (rows: T[]) => ReactNode;
}

/** PagedTable with its paging state inside, for a table that needs nothing else from it. */
export function PagedRows<T>({ rows, noun, children, ...options }: PagedRowsProps<T>) {
  const pages = usePages(rows, options);
  return <PagedTable pages={pages} noun={noun}>{children(pages.rows)}</PagedTable>;
}

"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon-paths";
import { Select } from "@/components/ui/select";

interface PagerProps {
  /** Rows loaded so far. */
  total: number;
  /** Zero-based page shown. */
  page: number;
  /** Pages loaded so far. */
  pageCount: number;
  /** More rows exist past the last loaded page; Next stays on and asks for them. */
  hasMore: boolean;
  busy?: boolean;
  /** Any page, including pageCount when hasMore: the caller loads it. */
  onPage: (page: number) => void;
  pageSize: number;
  pageSizes: readonly number[];
  onPageSize: (size: number) => void;
  /** "1–20 of 100+ readings", on the left. */
  summary: ReactNode;
  label: string;
}

/** Up to five page numbers, centred on the current page where there is room. */
export function pageWindow(page: number, pageCount: number): number[] {
  const start = Math.max(0, Math.min(page - 2, pageCount - 5));
  return Array.from({ length: Math.min(5, pageCount) }, (_, i) => start + i);
}

function Step({ icon, label, disabled, onClick }: { icon: IconName; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" className="sc-pager__step" aria-label={label} disabled={disabled} onClick={onClick}>
      <Icon name={icon} />
    </button>
  );
}

/** A table's footer bar: the rows shown, first/previous/page numbers/next/last, and rows per page. Steps and
 * size show only when they can do something: a table that fits on one page shows just its count. */
export function Pager({ total, page, pageCount, hasMore, busy = false, onPage, pageSize, pageSizes, onPageSize, summary, label }: PagerProps) {
  const last = pageCount - 1;
  const canStep = pageCount > 1 || hasMore;
  const canResize = total > Math.min(...pageSizes) || hasMore;
  return (
    <nav className="sc-pager" aria-label={label}>
      <span className="sc-pager__summary">{summary}</span>
      {canStep && <span className="sc-pager__pages">
        <Step icon="chevrons-left" label="First page" disabled={page === 0} onClick={() => onPage(0)} />
        <Step icon="chevron-left" label="Previous page" disabled={page === 0} onClick={() => onPage(page - 1)} />
        {pageWindow(page, pageCount).map((n) => (
          <button key={n} type="button" className="sc-pager__page" aria-current={n === page ? "page" : undefined}
            aria-label={`Page ${n + 1}`} onClick={() => onPage(n)}>{n + 1}</button>
        ))}
        <Step icon="chevron-right" label="Next page" disabled={busy || (page >= last && !hasMore)} onClick={() => onPage(page + 1)} />
        <Step icon="chevrons-right" label="Last loaded page" disabled={page >= last} onClick={() => onPage(last)} />
      </span>}
      {canResize && <span className="sc-pager__size">
        <span aria-hidden="true">Rows</span>
        <Select aria-label="Rows per page" value={pageSize} onChange={onPageSize}
          options={pageSizes.map((size) => ({ value: size, label: String(size) }))} />
      </span>}
    </nav>
  );
}

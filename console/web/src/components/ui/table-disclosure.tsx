import type { ReactNode } from "react";

/** "Show as a table": the table opens inside the page, inset and at a set height, scrolling on its
 * own, so one opened table never stretches the page (pic 14). */
export function TableDisclosure({ label = "Show as a table", children }: { label?: string; children: ReactNode }) {
  return (
    <details className="sc-inset-table">
      <summary className="sc-help">{label}</summary>
      <div className="sc-inset-table__body">{children}</div>
    </details>
  );
}

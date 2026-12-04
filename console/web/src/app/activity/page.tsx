import type { Metadata } from "next";
import { AuditTable } from "@/components/audit/audit-table";
import { AppShell } from "@/components/shell/app-shell";

export const metadata: Metadata = { title: "Activity" };

/** What changed, by whom and when: the audit log as a page of its own (audit 1, N2; decided
 * 2026-12-03). It used to be a tab of Developer. */
export default function ActivityPage() {
  return (
    <AppShell title="Activity">
      <AuditTable />
    </AppShell>
  );
}

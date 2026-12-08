import type { Metadata } from "next";
import { NotFoundBody } from "@/components/feedback/not-found-body";
import { AppShell } from "@/components/shell/app-shell";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <AppShell title="Not found">
      <NotFoundBody />
    </AppShell>
  );
}

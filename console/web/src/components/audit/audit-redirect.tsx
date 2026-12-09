"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** The audit log is the Activity page now; old /audit/ links land there. */
export function AuditRedirect() {
  const router = useRouter();
  useEffect(() => router.replace("/activity/"), [router]);
  return <span className="sc-tag">The audit log is now the Activity page…</span>;
}

"use client";

import { startPath } from "@/lib/preferences";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// A static export has no server redirect; send the browser to its start page.
export default function Home() {
  const router = useRouter();
  useEffect(() => router.replace(startPath()), [router]);
  return <main className="sc-main"><a className="sc-link" href="/dashboard/">Open the Dashboard</a></main>;
}

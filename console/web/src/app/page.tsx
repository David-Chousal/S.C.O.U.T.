"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// A static export has no server redirect; send the browser to the Fleet page.
export default function Home() {
  const router = useRouter();
  useEffect(() => router.replace("/dashboard/"), [router]);
  return <main className="sc-main"><a className="sc-link" href="/dashboard/">Open the Dashboard</a></main>;
}

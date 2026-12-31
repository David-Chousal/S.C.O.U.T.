"use client";

import { useEffect } from "react";
import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { useToast } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { AccountView } from "@/lib/api/types";
import { announceDataChanged } from "@/lib/data-changed";
import { useApi } from "@/lib/use-api";
import { DataSection } from "./data-section";
import { ProfileSection } from "./profile-section";
import { SessionsSection } from "./sessions-section";
import { SignInSection } from "./sign-in-section";

/** Back from GitHub or Google: say how it went (a one-time message from the Worker), then tidy the address. */
function useConnectResult(): void {
  const { show } = useToast();
  useEffect(() => {
    const url = new URL(window.location.href);
    const result = url.searchParams.get("connect");
    if (!result) return;
    url.searchParams.delete("connect");
    window.history.replaceState(null, "", url);
    const connected = result === "done";
    api.flash().catch(() => ({ message: null })).then(({ message }) =>
      show({ tone: connected ? "ok" : "failed", title: connected ? "Connected" : "Not connected", detail: message ?? undefined }));
  }, [show]);
}

/** Settings → Account: who you are, how you sign in, where you are signed in, and your data. */
export function AccountPanel() {
  const view = useApi<AccountView>(api.account);
  useConnectResult();
  // announceDataChanged reloads this read and the shell's own copy of who is signed in.
  const changed = announceDataChanged;

  if (!view.data) {
    return (
      <>
        {view.error ? <LoadFailure error={view.error} onRetry={view.reload} /> : <DelayedSkeleton rows={4} label="Loading your account" />}
        {/* Signing out never waits for the rest of the page. */}
        <SessionsSection sessions={[]} onChanged={changed} />
      </>
    );
  }
  return (
    <>
      <ProfileSection account={view.data.account} onChanged={changed} />
      {!view.data.account.self_signup && <SignInSection view={view.data} onChanged={changed} />}
      <SessionsSection sessions={view.data.sessions} onChanged={changed} />
      <DataSection />
    </>
  );
}

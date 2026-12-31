"use client";

import { useState } from "react";
import { useToast } from "@/components/feedback/toaster";
import { SettingsRow, SettingsSection } from "@/components/settings/settings-card";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";

const CONTACT = "console@scoutscu.com";

function saveFile(name: string, data: unknown): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

/** What the console keeps about you: a copy of it, and how to have it deleted. */
export function DataSection() {
  const { show } = useToast();
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      saveFile("scout-console-my-data.json", (await api.exportAccount()).export);
    } catch (failure) {
      show({ tone: "failed", title: "Not downloaded", detail: failure instanceof Error ? failure.message : undefined });
    } finally {
      setBusy(false);
    }
  }

  return (
    <SettingsSection title="Your data" about={<>What the console keeps, and why, is on the <a className="sc-link" href="/privacy/">Privacy page</a>.</>}>
      <SettingsRow title="Download your data" help="Your profile, devices, alerts, API token names and activity, as a JSON file.">
        <Key size="sm" disabled={busy} onClick={download}>Download</Key>
      </SettingsRow>
      <SettingsRow title="Delete your account" help="Email us and we delete your account and its data. It leaves the backups within 35 days.">
        <a className="sc-key sc-key--sm" href={`mailto:${CONTACT}?subject=Delete%20my%20console%20account`}>Email to delete</a>
      </SettingsRow>
    </SettingsSection>
  );
}

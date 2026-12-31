"use client";

import { useRouter } from "next/navigation";
import { useToast } from "@/components/feedback/toaster";
import { ActionMenu } from "@/components/overlays/action-menu";
import { SettingsRow, SettingsSection } from "@/components/settings/settings-card";
import { forgetSession } from "@/components/shell/session-cache";
import { ConfirmKey } from "@/components/ui/confirm-key";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { AccountSession } from "@/lib/api/types";
import { agoWords } from "@/lib/format";
import { useStamp } from "@/lib/preferences-context";

interface SessionsSectionProps {
  sessions: readonly AccountSession[];
  onChanged: () => void;
}

const message = (failure: unknown) => (failure instanceof Error ? failure.message : undefined);
const deviceName = (session: AccountSession) => session.device || "Unknown device";

/** Where you are signed in, and signing out: one device, the others, or all of them. */
export function SessionsSection({ sessions, onChanged }: SessionsSectionProps) {
  const router = useRouter();
  const stamp = useStamp();
  const { show } = useToast();
  const here = sessions.find((session) => session.current);
  const others = sessions.filter((session) => !session.current);

  function leave() {
    forgetSession();
    router.replace("/login/");
  }

  async function signOut() {
    // Leaving even if the request fails: the session cookie is the server's to clear, and a
    // failed sign-out still sends the browser to sign-in, where a stale cookie is re-checked.
    await api.signOut().catch(() => undefined);
    leave();
  }

  async function run(work: () => Promise<unknown>, title: string) {
    try {
      await work();
      show({ tone: "ok", title });
    } catch (failure) {
      show({ tone: "failed", title: "Still signed in", detail: message(failure) });
    }
    onChanged();
  }

  async function signOutEverywhere() {
    try {
      await api.signOutEverywhere();
      leave();
    } catch (failure) {
      show({ tone: "failed", title: "Still signed in", detail: message(failure) });
    }
  }

  return (
    <SettingsSection title="Devices" about="Where you're signed in. A sign-in lasts 7 days. If you don't recognise a device, sign it out and change your password.">
      <SettingsRow title={here?.device || "This browser"} help={here ? `This browser. Signed in ${stamp(here.created_at)}.` : "The one you're using now."}>
        <Key variant="danger" onClick={signOut}>Sign out</Key>
      </SettingsRow>
      {others.map((session) => (
        <div className="sc-setrow sc-setrow--inline" key={session.id}>
          <div className="sc-setrow__text">
            <span className="sc-setrow__title">{deviceName(session)}</span>
            <span className="sc-help">Last used {agoWords(session.last_seen_at)}. Signed in {stamp(session.created_at)}.</span>
          </div>
          <ActionMenu label={`${deviceName(session)} actions`} items={[
            { label: "Sign out", icon: "logout", danger: true, onSelect: () => void run(() => api.endSession(session.id), `${deviceName(session)} signed out`) },
          ]} />
        </div>
      ))}
      {others.length > 0 && (
        <SettingsRow title="Other devices" help="Signs out everything but this browser.">
          <Key onClick={() => void run(api.endOtherSessions, "Other devices signed out")}>Sign out others</Key>
        </SettingsRow>
      )}
      <SettingsRow title="Every device" help="Use this if a laptop or phone went missing. It signs you out here too.">
        <ConfirmKey label="Sign out everywhere" title="Sign out on every device?" confirmLabel="Sign out everywhere" onConfirm={signOutEverywhere}>
          Every browser and phone signed in as you is signed out, this one included.
        </ConfirmKey>
      </SettingsRow>
    </SettingsSection>
  );
}

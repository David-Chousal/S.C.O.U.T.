"use client";

import type { Providers } from "@/lib/api/types";
import { useApi } from "@/lib/use-api";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/feedback/toaster";
import { forgetSession } from "@/components/shell/session-cache";
import { ConfirmKey } from "@/components/ui/confirm-key";
import { SettingsRow, SettingsSection } from "@/components/settings/settings-card";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import { ROLE_LABEL, useSession } from "@/lib/session";

/** Settings → Account: who you are, how you sign in, and signing out here or everywhere. The top
 * bar's account menu also signs out, and links here. */
export function AccountPanel() {
  const { user } = useSession();
  const router = useRouter();
  const { show } = useToast();
  const ways = user.selfSignup ? "Guest sign-in (name and email)" : [user.hasPassword && "Password", user.github && "GitHub", user.google && "Google"].filter(Boolean).join(", ") || "No sign-in method yet";

  async function signOut() {
    // Leaving even if the request fails: the session cookie is the server's to clear, and a
    // failed sign-out still sends the browser to sign-in, where a stale cookie is re-checked.
    await api.signOut().catch(() => undefined);
    forgetSession();
    router.replace("/login/");
  }

  async function signOutEverywhere() {
    try {
      await api.signOutEverywhere();
      forgetSession();
      router.replace("/login/");
    } catch (failure) {
      show({ tone: "failed", title: "Still signed in", detail: failure instanceof Error ? failure.message : undefined });
    }
  }

  const providers = useApi<Providers>(api.providers);
  const linkable = [providers.data?.github && "GitHub", providers.data?.google && "Google"].filter(Boolean).join(" or ");
  return (
    <>
      {/* Linking is offered only when a provider is set up (audit 2, P2-61). */}
      <SettingsSection title="You" about={linkable && `Signing in with ${linkable} under this same verified email links it to this account.`}>
        <dl className="sc-setfacts">
          <div><dt>Name</dt><dd>{user.name}</dd></div>
          <div><dt>Email</dt><dd>{user.email}</dd></div>
          <div><dt>Role</dt><dd>{ROLE_LABEL[user.role]}</dd></div>
          <div><dt>Signs in with</dt><dd>{ways}</dd></div>
        </dl>
      </SettingsSection>
      <SettingsSection title="Sessions" about="Sign out here, or everywhere at once.">
        <SettingsRow title="This browser" help="Other devices stay signed in.">
          <Key variant="danger" icon="logout" onClick={signOut}>Sign out</Key>
        </SettingsRow>
        <SettingsRow title="Every device" help="Use this if a laptop or phone went missing. It signs you out here too.">
          <ConfirmKey label="Sign out everywhere" title="Sign out on every device?" confirmLabel="Sign out everywhere" onConfirm={signOutEverywhere}>
            Every browser and phone signed in as you is signed out, this one included.
          </ConfirmKey>
        </SettingsRow>
      </SettingsSection>
    </>
  );
}

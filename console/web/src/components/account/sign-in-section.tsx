"use client";

import { useId, useState } from "react";
import { PasswordField } from "@/components/auth/password-field";
import { useToast } from "@/components/feedback/toaster";
import { SettingsRow, SettingsSection } from "@/components/settings/settings-card";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { AccountView, Provider } from "@/lib/api/types";
import { AccountDialog } from "./account-dialog";

const LABEL: Record<Provider, string> = { github: "GitHub", google: "Google" };
const PROVIDERS: readonly Provider[] = ["github", "google"];
const MIN_PASSWORD = 12;

type Open = { kind: "password" } | { kind: "connect" | "disconnect"; provider: Provider } | null;

interface SignInSectionProps {
  view: AccountView;
  onChanged: () => void;
}

/** The ways into this account: a password, GitHub and Google. Changing any of them needs a recent
 * sign-in or the current password; the Worker checks, these dialogs ask. */
export function SignInSection({ view, onChanged }: SignInSectionProps) {
  const [open, setOpen] = useState<Open>(null);
  const { methods } = view;
  const ways = [methods.password, methods.github.connected && methods.github.available, methods.google.connected && methods.google.available].filter(Boolean).length;
  const close = () => setOpen(null);
  const done = () => { close(); onChanged(); };
  // Offered when the provider is set up here, or already connected.
  const shown = PROVIDERS.filter((provider) => methods[provider].available || methods[provider].connected);

  return (
    <SettingsSection title="Sign-in methods" about="Keep two, so losing one never locks you out. We email you whenever one changes.">
      <SettingsRow title="Password" help={methods.password ? "Set. Changing it signs out your other devices." : "Not set. Add one to sign in with your email too."}>
        <Key size="sm" onClick={() => setOpen({ kind: "password" })}>{methods.password ? "Change password" : "Set password"}</Key>
      </SettingsRow>
      {shown.map((provider) => {
        const { connected } = methods[provider];
        const only = connected && ways === 1 && methods[provider].available;
        return (
          <SettingsRow key={provider} title={LABEL[provider]}
            help={only ? "Connected. It's your only way in, so set a password before removing it." : connected ? "Connected. You can sign in with it." : "Not connected."}>
            {connected
              ? <Key size="sm" locked={only ? "Set a password first: this is your only way to sign in." : undefined} onClick={() => setOpen({ kind: "disconnect", provider })}>{`Disconnect ${LABEL[provider]}`}</Key>
              : <Key size="sm" onClick={() => setOpen({ kind: "connect", provider })}>{`Connect ${LABEL[provider]}`}</Key>}
          </SettingsRow>
        );
      })}
      {open?.kind === "password" && <PasswordDialog view={view} onClose={close} onDone={done} />}
      {(open?.kind === "connect" || open?.kind === "disconnect") && <ProviderDialog view={view} provider={open.provider} connect={open.kind === "connect"} onClose={close} onDone={done} />}
    </SettingsSection>
  );
}

/** Shown to someone with no password whose sign-in is too old to count as proof. */
const SIGN_IN_AGAIN = "To protect your account, sign out and sign in again, then do this within 10 minutes.";

interface MethodDialogProps {
  view: AccountView;
  onClose: () => void;
  onDone: () => void;
}

function PasswordDialog({ view, onClose, onDone }: MethodDialogProps) {
  const { show } = useToast();
  const formId = useId();
  const had = view.methods.password;
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");

  async function save() {
    if (had) await api.confirmIdentity(current);
    await api.changePassword(next);
    show({ tone: "ok", title: had ? "Password changed" : "Password set", detail: "Your other devices are signed out." });
    onDone();
  }

  return (
    <AccountDialog title={had ? "Change password" : "Set a password"} submitLabel={had ? "Change password" : "Set password"} formId={formId} onClose={onClose} onSubmit={save}>
      {/* For password managers: which account the new password belongs to. */}
      <input type="text" name="username" autoComplete="username" value={view.account.email} readOnly hidden />
      {had && <PasswordField label="Current password" autoComplete="current-password" value={current} onChange={setCurrent} />}
      <PasswordField label="New password" autoComplete="new-password" minLength={MIN_PASSWORD} value={next} onChange={setNext} />
      <p className="sc-help">At least {MIN_PASSWORD} characters. A few unrelated words work well. {!had && !view.confirmed && SIGN_IN_AGAIN}</p>
    </AccountDialog>
  );
}

interface ProviderDialogProps extends MethodDialogProps {
  provider: Provider;
  connect: boolean;
}

function ProviderDialog({ view, provider, connect, onClose, onDone }: ProviderDialogProps) {
  const { show } = useToast();
  const formId = useId();
  const [current, setCurrent] = useState("");
  const label = LABEL[provider];
  const askPassword = !view.confirmed && view.methods.password;

  async function go() {
    if (askPassword) await api.confirmIdentity(current);
    if (connect) {
      const { url } = await api.connectProvider(provider);
      window.location.assign(url);
      return;
    }
    await api.disconnectProvider(provider);
    show({ tone: "ok", title: `${label} disconnected` });
    onDone();
  }

  return (
    <AccountDialog title={connect ? `Connect ${label}?` : `Disconnect ${label}?`} submitLabel={connect ? `Continue to ${label}` : "Disconnect"}
      danger={!connect} formId={formId} onClose={onClose} onSubmit={go}>
      <p>
        {connect
          ? `You go to ${label} to approve it, then come back here. The console reads only your ${label} account ID, name and verified email.`
          : `You can't sign in with ${label} until you connect it again. Signing in with a ${label} account that uses ${view.account.email} also connects it again.`}
      </p>
      {askPassword && <PasswordField label="Current password" autoComplete="current-password" value={current} onChange={setCurrent} />}
      {!view.confirmed && !view.methods.password && <p className="sc-help">{SIGN_IN_AGAIN}</p>}
    </AccountDialog>
  );
}

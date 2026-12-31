"use client";

import { useId, useState } from "react";
import { useToast } from "@/components/feedback/toaster";
import { ActionMenu } from "@/components/overlays/action-menu";
import { SettingsRow } from "@/components/settings/settings-card";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { AccountView, TwoFactorSetup } from "@/lib/api/types";
import { plural } from "@/lib/format";
import { AccountDialog } from "./account-dialog";
import { useIdentityProof } from "./identity-proof";
import { QrCode } from "./qr-code";
import { RecoveryCodesDialog } from "./recovery-codes-dialog";

type Open =
  | { kind: "start" | "off" | "renew" }
  | { kind: "scan"; setup: TwoFactorSetup }
  | { kind: "codes"; codes: readonly string[] }
  | null;

const FEW_CODES = 3;

interface TwoFactorRowProps {
  view: AccountView;
  onChanged: () => void;
}

/** Settings → Account → Two-factor sign-in: set it up, make new recovery codes, turn it off. */
export function TwoFactorRow({ view, onChanged }: TwoFactorRowProps) {
  const [open, setOpen] = useState<Open>(null);
  const { on, available, codes_left: left } = view.two_factor;
  if (!on && !available) return null;
  const close = () => setOpen(null);
  const done = () => { close(); onChanged(); };

  const help = on
    ? `On. Signing in also takes a code from your app. ${plural(left, "recovery code")} left${left <= FEW_CODES ? "; make new ones soon" : ""}.`
    : "Off. Turn it on to also ask for a code from an app on your phone each time you sign in.";
  return (
    <SettingsRow title="Two-factor sign-in" help={help}>
      {on
        ? <ActionMenu alwaysMenu label="Two-factor sign-in actions" items={[
            { label: "New recovery codes", icon: "lock", onSelect: () => setOpen({ kind: "renew" }) },
            { label: "Turn off", icon: "close", danger: true, onSelect: () => setOpen({ kind: "off" }) },
          ]} />
        : <Key onClick={() => setOpen({ kind: "start" })}>Set up two-factor</Key>}
      {open?.kind === "start" && <StartDialog key="start" view={view} onClose={close} onReady={(setup) => setOpen({ kind: "scan", setup })} />}
      {open?.kind === "scan" && <ScanDialog key="scan" view={view} setup={open.setup} onClose={close} onDone={(codes) => setOpen({ kind: "codes", codes })} />}
      {open?.kind === "renew" && <RenewDialog view={view} onClose={close} onDone={(codes) => setOpen({ kind: "codes", codes })} />}
      {open?.kind === "codes" && <RecoveryCodesDialog codes={open.codes} onClose={done} />}
      {open?.kind === "off" && <TurnOffDialog view={view} onClose={close} onDone={done} />}
    </SettingsRow>
  );
}

const needsOf = (view: AccountView) => ({ hasPassword: view.methods.password, twoFactor: view.two_factor.on, confirmed: view.confirmed });

interface StepProps<T> {
  view: AccountView;
  onClose: () => void;
  onDone: (result: T) => void;
}

function StartDialog({ view, onClose, onReady }: Pick<StepProps<never>, "view" | "onClose"> & { onReady: (setup: TwoFactorSetup) => void }) {
  const formId = useId();
  const proof = useIdentityProof(needsOf(view));
  return (
    <AccountDialog title="Set up two-factor sign-in" submitLabel="Continue" formId={formId} onClose={onClose}
      onSubmit={async () => onReady(await proof.run(api.setUpTwoFactor))}>
      <p>You need an authenticator app, such as Google Authenticator, Apple Passwords or 1Password. It shows a new 6-digit code every 30 seconds.</p>
      <p className="sc-help">The code is asked for however you sign in: password, GitHub, Google or a reset link.</p>
      {proof.fields}
    </AccountDialog>
  );
}

function ScanDialog({ view, setup, onClose, onDone }: StepProps<readonly string[]> & { setup: TwoFactorSetup }) {
  const formId = useId();
  const proof = useIdentityProof({ ...needsOf(view), confirmed: true });
  const [code, setCode] = useState("");
  return (
    <AccountDialog title="Add it to your app" submitLabel="Turn on" formId={formId} onClose={onClose}
      onSubmit={async () => onDone((await proof.run(() => api.turnOnTwoFactor(code))).codes)}>
      <p>Scan this with your authenticator app, then type the code it shows.</p>
      <QrCode value={setup.url} label="QR code for your authenticator app" />
      <p className="sc-help">On this phone? <a className="sc-link" href={setup.url}>Open your authenticator app</a>, or type this key into it:</p>
      <code className="sc-secret">{setup.secret.replace(/(.{4})(?=.)/g, "$1 ")}</code>
      <label className="sc-fieldset">
        <span className="sc-fieldset__label"><span className="sc-tag">6-digit code</span></span>
        <input className="sc-input sc-auth-code" name="code" inputMode="numeric" autoComplete="one-time-code" required pattern="\d{6}" maxLength={6}
          value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} />
      </label>
      <p className="sc-help">Turning it on signs out your other devices.</p>
      {proof.fields}
    </AccountDialog>
  );
}

function RenewDialog({ view, onClose, onDone }: StepProps<readonly string[]>) {
  const formId = useId();
  const proof = useIdentityProof(needsOf(view));
  return (
    <AccountDialog title="Make new recovery codes?" submitLabel="Make new codes" formId={formId} onClose={onClose}
      onSubmit={async () => onDone((await proof.run(api.newRecoveryCodes)).codes)}>
      <p>You get ten new codes. The ones you saved before stop working.</p>
      {proof.fields}
    </AccountDialog>
  );
}

function TurnOffDialog({ view, onClose, onDone }: Omit<StepProps<never>, "onDone"> & { onDone: () => void }) {
  const { show } = useToast();
  const formId = useId();
  const proof = useIdentityProof(needsOf(view));
  async function turnOff() {
    await proof.run(api.turnOffTwoFactor);
    show({ tone: "ok", title: "Two-factor sign-in is off" });
    onDone();
  }
  return (
    <AccountDialog title="Turn off two-factor sign-in?" submitLabel="Turn off" danger formId={formId} onClose={onClose} onSubmit={turnOff}>
      <p>Your password, GitHub or Google will be enough to sign in. Your recovery codes stop working.</p>
      {proof.fields}
    </AccountDialog>
  );
}

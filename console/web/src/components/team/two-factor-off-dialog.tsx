"use client";

import { useId } from "react";
import { AccountDialog } from "@/components/account/account-dialog";
import { useIdentityProof } from "@/components/account/identity-proof";
import { useToast } from "@/components/feedback/toaster";
import { api } from "@/lib/api/client";
import type { Member } from "@/lib/api/types";
import { useSession } from "@/lib/session";

interface TwoFactorOffDialogProps {
  member: Member;
  onClose: () => void;
  onDone: () => void;
}

/** An admin helps someone who lost their phone and their recovery codes. The admin proves who they
 * are first, as for their own sign-in. */
export function TwoFactorOffDialog({ member, onClose, onDone }: TwoFactorOffDialogProps) {
  const { user } = useSession();
  const { show } = useToast();
  const formId = useId();
  const proof = useIdentityProof({ hasPassword: user.hasPassword, twoFactor: Boolean(user.twoFactor), confirmed: !user.hasPassword });
  const name = member.name || member.email;

  async function turnOff() {
    await proof.run(() => api.turnOffTwoFactorFor(member.id));
    show({ tone: "ok", title: `Two-factor sign-in is off for ${name}` });
    onDone();
  }

  return (
    <AccountDialog title={`Turn off two-factor for ${name}?`} submitLabel="Turn off" danger formId={formId} onClose={onClose} onSubmit={turnOff}>
      <p>Only do this if they lost their phone and their recovery codes. Speak to them first, in person or on a call: a message or an email could be from someone else.</p>
      <p className="sc-help">They are signed out everywhere and emailed about it. They can then sign in without a code and set it up again.</p>
      {proof.fields}
    </AccountDialog>
  );
}

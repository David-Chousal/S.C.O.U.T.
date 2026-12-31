"use client";

import { useState, type ReactNode } from "react";
import { PasswordField } from "@/components/auth/password-field";
import { api } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";

/** Shown to someone with no password whose sign-in is too old to count as proof. */
export const SIGN_IN_AGAIN = "To protect your account, sign out and sign in again, then do this within 10 minutes.";

interface ProofNeeds {
  hasPassword: boolean;
  twoFactor: boolean;
  /** Proved in the last 10 minutes, so nothing is asked unless the Worker says otherwise. */
  confirmed: boolean;
}

interface IdentityProof {
  /** The current password, and a code with two-factor on; nothing when neither is needed. */
  fields: ReactNode;
  /** Prove it, then do `action`. If the proof ran out meanwhile, the fields appear for another try. */
  run: <T>(action: () => Promise<T>) => Promise<T>;
}

/** The recent proof of identity every sign-in change needs (worker/account.js), inside any form. */
export function useIdentityProof({ hasPassword, twoFactor, confirmed }: ProofNeeds): IdentityProof {
  const [asking, setAsking] = useState(!confirmed);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");

  async function run<T>(action: () => Promise<T>): Promise<T> {
    if (asking && hasPassword) {
      await (twoFactor ? api.confirmIdentity(password, code) : api.confirmIdentity(password));
      // Proved for 10 minutes: a code works once, so a second try must not send it again.
      setAsking(false);
    }
    try {
      return await action();
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 403) setAsking(true);
      throw failure;
    }
  }

  const fields = !asking ? null : hasPassword ? (
    <>
      <PasswordField label="Current password" autoComplete="current-password" value={password} onChange={setPassword} />
      {twoFactor && (
        <label className="sc-fieldset">
          <span className="sc-fieldset__label"><span className="sc-tag">Authenticator or recovery code</span></span>
          <input className="sc-input" name="code" autoComplete="one-time-code" autoCapitalize="none" spellCheck={false} required maxLength={24}
            value={code} onChange={(event) => setCode(event.target.value)} />
        </label>
      )}
    </>
  ) : <p className="sc-help">{SIGN_IN_AGAIN}</p>;

  return { fields, run };
}

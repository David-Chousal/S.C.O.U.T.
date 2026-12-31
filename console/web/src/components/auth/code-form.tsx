"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Banner } from "@/components/feedback/banner";
import { Icon } from "@/components/ui/icon";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";
import { startPath } from "@/lib/preferences";

const TIMED_OUT = 410;

interface CodeFormProps {
  /** Back to the first step; with a message when the Worker ended this sign-in. */
  onBack: (message?: string) => void;
}

/** The second step of signing in, for someone with two-factor on: a code from their app, or one of
 * their recovery codes. It takes the place of the team's form in the sign-in card. */
export function CodeForm({ onBack }: CodeFormProps) {
  const router = useRouter();
  const [recovery, setRecovery] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => field.current?.focus({ preventScroll: true }), [recovery]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.signInCode(code);
      router.replace(startPath());
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : "Sign-in failed.";
      if (failure instanceof ApiError && failure.status === TIMED_OUT) return onBack(message);
      setError(message);
      setCode("");
      setBusy(false);
      field.current?.focus({ preventScroll: true });
    }
  }

  function swap() {
    setRecovery(!recovery);
    setCode("");
    setError("");
  }

  return (
    <form className="sc-auth-form" onSubmit={onSubmit}>
      <div className="sc-auth-form__head">
        <h1>{recovery ? "Use a recovery code" : "Enter your code"}</h1>
        <span className="sc-help">{recovery ? "One of the codes you saved when you turned on two-factor sign-in. Each works once." : "The 6-digit code your authenticator app shows for the S.C.O.U.T. Console."}</span>
      </div>
      {error && <Banner tone="failed">{error}</Banner>}
      <label className="sc-fieldset">
        <span className="sc-fieldset__label"><span className="sc-tag">{recovery ? "Recovery code" : "Code"}</span></span>
        {recovery
          ? <input ref={field} className="sc-input" name="recovery-code" autoComplete="off" autoCapitalize="characters" spellCheck={false} required maxLength={24}
              value={code} onChange={(event) => setCode(event.target.value)} />
          : <input ref={field} className="sc-input sc-auth-code" name="code" inputMode="numeric" autoComplete="one-time-code" required pattern="\d{6}" maxLength={6}
              value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} />}
      </label>
      <Key variant="primary" type="submit" className="sc-auth-form__submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"} <Icon name="return" />
      </Key>
      <div className="sc-auth-form__links">
        <button type="button" className="sc-link" onClick={swap}>{recovery ? "Use your authenticator app" : "Use a recovery code"}</button>
      </div>
      <span className="sc-help">Lost your phone and your recovery codes? Ask an admin to turn off two-factor sign-in for you.</span>
      <Key className="sc-auth-form__back" icon="chevron-left" onClick={() => onBack()}>Back to sign in</Key>
    </form>
  );
}

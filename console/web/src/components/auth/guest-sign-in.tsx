"use client";

import { startPath } from "@/lib/preferences";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type Ref } from "react";
import { Banner } from "@/components/feedback/banner";
import { Icon } from "@/components/ui/icon";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import { ProviderLinks } from "./provider-links";

interface GuestSignInProps {
  /** Turn the card back to the team's sign-in. */
  onBack: () => void;
  /** The first field, so the card can move focus there when it turns. */
  firstFieldRef?: Ref<HTMLInputElement>;
}

type Step = "details" | "code";

const failure = (error: unknown, fallback: string) => (error instanceof Error ? error.message : fallback);

/** "Sign in as guest": view only, no account. The guest proves the email (David, 2026-12-10): with
 * Google or GitHub, or with a name and an email and then the 6-digit code emailed to it. It is the
 * back face of the sign-in card (LoginForm turns the card), never a second form below it. */
export function GuestSignIn({ onBack, firstFieldRef }: GuestSignInProps) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const codeField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === "code") codeField.current?.focus({ preventScroll: true });
  }, [step]);

  async function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.guestCode(name.trim(), email.trim());
      setCode("");
      setNote("");
      setStep("code");
    } catch (reason) {
      setError(failure(reason, "We couldn't send the code."));
    } finally {
      setBusy(false);
    }
  }

  async function sendAgain() {
    setBusy(true);
    setError("");
    try {
      await api.guestCode(name.trim(), email.trim());
      setCode("");
      setNote("A new code is on its way. Only the newest one works.");
      codeField.current?.focus({ preventScroll: true });
    } catch (reason) {
      setError(failure(reason, "We couldn't send the code."));
    } finally {
      setBusy(false);
    }
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.guestSignIn(name.trim(), email.trim(), code.trim());
      router.replace(startPath());
    } catch (reason) {
      setError(failure(reason, "Guest sign-in failed."));
      setBusy(false);
    }
  }

  function changeEmail() {
    setError("");
    setNote("");
    setStep("details");
  }

  if (step === "code") {
    return (
      <form className="sc-auth-form" onSubmit={signIn}>
        <div className="sc-auth-form__head">
          <h1>Check your email</h1>
          <span className="sc-help">We sent a 6-digit code to <strong>{email.trim()}</strong>. It expires in 10 minutes.</span>
        </div>
        {error && <Banner tone="failed">{error}</Banner>}
        {note && !error && <span className="sc-help" role="status">{note}</span>}
        <label className="sc-fieldset">
          <span className="sc-fieldset__label"><span className="sc-tag">Code</span></span>
          <input ref={codeField} className="sc-input sc-auth-code" name="code" inputMode="numeric" autoComplete="one-time-code"
            required pattern="\d{6}" maxLength={6} value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} />
        </label>
        <Key variant="primary" type="submit" className="sc-auth-form__submit" disabled={busy}>
          {busy ? "Signing in…" : "Continue as guest"} <Icon name="return" />
        </Key>
        <div className="sc-auth-form__links">
          <button type="button" className="sc-link" onClick={sendAgain} disabled={busy}>Send a new code</button>
          <button type="button" className="sc-link" onClick={changeEmail}>Use a different email</button>
        </div>
        <Key className="sc-auth-form__back" icon="chevron-left" onClick={onBack}>Back to sign in</Key>
      </form>
    );
  }

  return (
    <form className="sc-auth-form" onSubmit={sendCode}>
      <div className="sc-auth-form__head">
        <h1>Look round as a guest</h1>
        <span className="sc-help">Every page and setting, view only, with no account.</span>
      </div>
      {error && <Banner tone="failed">{error}</Banner>}
      <ProviderLinks guest />
      <label className="sc-fieldset">
        <span className="sc-fieldset__label"><span className="sc-tag">Name</span></span>
        <input ref={firstFieldRef} className="sc-input" name="name" autoComplete="name" required maxLength={80} value={name}
          onChange={(event) => setName(event.target.value)} />
      </label>
      <label className="sc-fieldset">
        <span className="sc-fieldset__label"><span className="sc-tag">Email</span></span>
        <input className="sc-input" name="guest-email" type="email" autoComplete="email" required value={email}
          onChange={(event) => setEmail(event.target.value)} />
      </label>
      <Key variant="primary" type="submit" className="sc-auth-form__submit" disabled={busy}>
        {busy ? "Sending…" : "Send code"} <Icon name="return" />
      </Key>
      <Key className="sc-auth-form__back" icon="chevron-left" onClick={onBack}>Back to sign in</Key>
    </form>
  );
}

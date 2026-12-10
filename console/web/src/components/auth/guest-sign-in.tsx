"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type Ref } from "react";
import { Banner } from "@/components/feedback/banner";
import { Icon } from "@/components/ui/icon";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";

interface GuestSignInProps {
  /** Turn the card back to the team's sign-in. */
  onBack: () => void;
  /** The first field, so the card can move focus there when it turns. */
  firstFieldRef?: Ref<HTMLInputElement>;
}

/** "Sign in as guest": a name and an email, no password, for a view-only look round the console.
 * It is the back face of the sign-in card (LoginForm turns the card), never a second form below it. */
export function GuestSignIn({ onBack, firstFieldRef }: GuestSignInProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.guestSignIn(name.trim(), email.trim());
      router.replace("/dashboard/");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Guest sign-in failed.");
      setBusy(false);
    }
  }

  return (
    <form className="sc-auth-form" onSubmit={onSubmit}>
      <div className="sc-auth-form__head">
        <h1>Look round as a guest</h1>
        <span className="sc-help">Every page and setting, view only, with no account. Team emails stay hidden.</span>
      </div>
      {error && <Banner tone="failed">{error}</Banner>}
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
        {busy ? "Signing in…" : "Continue as guest"} <Icon name="return" />
      </Key>
      <Key className="sc-auth-form__back" icon="chevron-left" onClick={onBack}>Back to sign in</Key>
    </form>
  );
}

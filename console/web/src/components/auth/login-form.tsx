"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Banner } from "@/components/feedback/banner";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import { GuestSignIn } from "./guest-sign-in";
import { PasswordField } from "./password-field";
import { ProviderLinks } from "./provider-links";
import { Icon } from "@/components/ui/icon";

type View = "team" | "guest";

/** Sign in with GitHub, Google or a password, or look round as a guest. The two are the faces of one
 * card: "Sign in as guest" turns the whole card into the guest form in place (both faces share one
 * grid cell, so the card never grows and nothing opens below it), and "Back to sign in" or Escape
 * turns it back. The face out of view is inert. A message left by a failed OAuth round trip (kept
 * server-side in a one-time cookie, never in the URL) shows above the team's form. */
export function LoginForm() {
  const router = useRouter();
  const [view, setView] = useState<View>("team");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const guestKey = useRef<HTMLButtonElement>(null);
  const guestField = useRef<HTMLInputElement>(null);
  const turned = useRef(false);

  useEffect(() => {
    fetch("/api/flash", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((body: { message?: string | null }) => body.message && setError(body.message))
      .catch(() => undefined);
  }, []);

  // Focus follows the card once it has turned (not on first load): to the guest form's first field,
  // or back to the key that opened it. preventScroll, so a phone does not jump mid-transition.
  useEffect(() => {
    if (!turned.current) return;
    const target = view === "guest" ? guestField.current : guestKey.current;
    target?.focus({ preventScroll: true });
  }, [view]);

  function turn(next: View) {
    turned.current = true;
    setView(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && view === "guest") turn("team");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await api.signIn(email.trim(), password);
      router.replace("/dashboard/");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Sign-in failed.");
      setBusy(false);
    }
  }

  return (
    <div className="sc-auth-card" data-view={view} onKeyDown={onKeyDown}>
      <div className="sc-auth-card__face" data-pane="team" inert={view !== "team"} aria-hidden={view !== "team"}>
        <form className="sc-auth-form" onSubmit={onSubmit}>
          <div className="sc-auth-form__head">
            <h1>Sign in</h1>
            <span className="sc-help">The command center for the S.C.O.U.T. buoys: live readings, remote settings, shore stations and the team.</span>
          </div>
          {error && <Banner tone="failed">{error}</Banner>}
          <ProviderLinks />
          <label className="sc-fieldset">
            <span className="sc-fieldset__label"><span className="sc-tag">Email</span></span>
            <input className="sc-input" name="email" type="email" autoComplete="username" required value={email}
              onChange={(event) => setEmail(event.target.value)} />
          </label>
          <PasswordField label="Password" autoComplete="current-password" value={password} onChange={setPassword} />
          <button className="sc-key sc-key--primary sc-auth-form__submit" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"} <Icon name="return" />
          </button>
          <span className="sc-help">Forgot it? Ask an admin for a reset link.</span>
        </form>
        <div className="sc-auth-guest__divider"><span className="sc-help">Not on the team?</span></div>
        <Key ref={guestKey} className="sc-auth-guest__open" icon="eye" onClick={() => turn("guest")}>Sign in as guest</Key>
      </div>
      <div className="sc-auth-card__face" data-pane="guest" inert={view !== "guest"} aria-hidden={view !== "guest"}>
        <GuestSignIn onBack={() => turn("team")} firstFieldRef={guestField} />
      </div>
    </div>
  );
}

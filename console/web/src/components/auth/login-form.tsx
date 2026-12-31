"use client";

import { startPath } from "@/lib/preferences";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { Banner } from "@/components/feedback/banner";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import { CodeForm } from "./code-form";
import { GuestSignIn } from "./guest-sign-in";
import { PasswordField } from "./password-field";
import { ProviderLinks } from "./provider-links";
import { ForgotPasswordForm } from "./token-forms";
import { Icon } from "@/components/ui/icon";

type View = "team" | "guest" | "forgot";

/** Sign in with GitHub, Google or a password, ask for a reset link, or look round as a guest. The
 * three are the faces of one card: "Sign in as guest" and "Forgot your password?" turn the whole card
 * into that form in place (the faces share one grid cell, so the card never grows and nothing opens
 * below it), and "Back to sign in" or Escape turns it back. A face out of view is inert. A message left by a failed OAuth round trip (kept
 * server-side in a one-time cookie, never in the URL) shows above the team's form. */
export function LoginForm() {
  const router = useRouter();
  const [view, setView] = useState<View>("team");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [needsCode, setNeedsCode] = useState(false);
  const guestKey = useRef<HTMLButtonElement>(null);
  const guestField = useRef<HTMLInputElement>(null);
  const forgotLink = useRef<HTMLAnchorElement>(null);
  const forgotField = useRef<HTMLInputElement>(null);
  const lastAway = useRef<Exclude<View, "team">>("guest");
  const turned = useRef(false);

  // Back from GitHub, Google or a reset link with two-factor on: only the code is missing.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("step") !== "code") return;
    url.searchParams.delete("step");
    window.history.replaceState(null, "", url);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser; this page is prerendered
    setNeedsCode(true);
  }, []);

  useEffect(() => {
    fetch("/api/flash", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((body: { message?: string | null }) => body.message && setError(body.message))
      .catch(() => undefined);
  }, []);

  // Focus follows the card once it has turned (not on first load): to the open form's first field,
  // or back to the control that opened it. preventScroll, so a phone does not jump mid-transition.
  useEffect(() => {
    if (!turned.current) return;
    const back = lastAway.current === "forgot" ? forgotLink.current : guestKey.current;
    const target = view === "guest" ? guestField.current : view === "forgot" ? forgotField.current : back;
    target?.focus({ preventScroll: true });
  }, [view]);

  function turn(next: View) {
    turned.current = true;
    if (next !== "team") lastAway.current = next;
    setView(next);
  }

  // A plain click turns the card; a modified click (new tab, new window) still opens /reset/.
  function openForgot(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    turn("forgot");
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && view !== "team") turn("team");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const { needs_code: codeNext } = await api.signIn(email.trim(), password);
      if (!codeNext) return router.replace(startPath());
      setError("");
      setPassword("");
      setBusy(false);
      setNeedsCode(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Sign-in failed.");
      setBusy(false);
    }
  }

  function startOver(message = "") {
    setError(message);
    setNeedsCode(false);
  }

  if (needsCode) return <CodeForm onBack={startOver} />;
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
          <div className="sc-auth-form__links">
            <a ref={forgotLink} className="sc-link" href="/reset/" onClick={openForgot}>Forgot your password?</a>
          </div>
        </form>
        <div className="sc-auth-divider"><span className="sc-help">Not on the team?</span></div>
        <Key ref={guestKey} className="sc-auth-guest__open" icon="eye" onClick={() => turn("guest")}>Sign in as guest</Key>
      </div>
      <div className="sc-auth-card__face" data-pane="guest" inert={view !== "guest"} aria-hidden={view !== "guest"}>
        <GuestSignIn onBack={() => turn("team")} firstFieldRef={guestField} />
      </div>
      <div className="sc-auth-card__face" data-pane="forgot" inert={view !== "forgot"} aria-hidden={view !== "forgot"}>
        <ForgotPasswordForm onBack={() => turn("team")} firstFieldRef={forgotField} />
      </div>
    </div>
  );
}

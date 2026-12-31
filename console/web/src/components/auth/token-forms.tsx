"use client";

import { startPath } from "@/lib/preferences";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent, type Ref } from "react";
import { Banner } from "@/components/feedback/banner";
import { Icon } from "@/components/ui/icon";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { Role } from "@/lib/api/types";
import { ROLE_LABEL } from "@/lib/session";
import { PasswordField } from "./password-field";
import { ProviderLinks } from "./provider-links";

type Check = { kind: "checking" } | { kind: "ok" } | { kind: "gone"; message: string };

function useToken(): string {
  return useSearchParams()?.get("token") ?? "";
}

interface InvalidLinkProps {
  title: string;
  message: string;
  /** What the person can do about it (audit 2, P2-45). */
  next: string;
  /** A link that does it, shown before the way back to sign in. */
  action?: { href: string; label: string };
}

/** An invite or reset link that cannot be used: why, what to do next, and the way back. */
export function InvalidLink({ title, message, next, action }: InvalidLinkProps) {
  useEffect(() => { document.title = `${title} · S.C.O.U.T. Console`; }, [title]);
  return (
    <div className="sc-auth-form">
      <div className="sc-auth-form__head"><h1>{title}</h1></div>
      {message && <Banner tone="failed">{message}</Banner>}
      <p className="sc-help">{next}</p>
      {action && <a className="sc-key sc-key--primary" href={action.href}>{action.label}</a>}
      <a className="sc-link" href="/login/">Go to sign in</a>
    </div>
  );
}

const INVITE_NEXT = "Ask the person who invited you for a new link; invites last 7 days.";
const RESET_NEXT = "Request a new link by email; it works once, for 24 hours.";
const RESET_AGAIN = { href: "/reset/", label: "Request a new link" };

/** /invite/?token=…: join with a password, or with GitHub / Google under the invited email. */
export function InviteForm() {
  const token = useToken();
  const router = useRouter();
  const [check, setCheck] = useState<Check>({ kind: "checking" });
  const [invite, setInvite] = useState<{ email: string; role: Role } | null>(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    api.invite(token).then(
      (result) => { setInvite(result.invite); setCheck({ kind: "ok" }); },
      (failure: unknown) => setCheck({ kind: "gone", message: failure instanceof Error ? failure.message : "This invite is not valid." }),
    );
  }, [token]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const { needs_code: codeNext } = await api.acceptInvite(token, name.trim(), password);
      router.replace(codeNext ? "/login/?step=code" : startPath());
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The account was not created.");
    }
  }

  if (!token) return <InvalidLink title="Invite not valid" message="This link has no invite in it." next={INVITE_NEXT} />;
  if (check.kind === "checking") return <span className="sc-tag" aria-busy="true">Checking the invite…</span>;
  if (check.kind === "gone" || !invite) return <InvalidLink title="Invite not valid" message={check.kind === "gone" ? check.message : ""} next={INVITE_NEXT} />;
  return (
    <form className="sc-auth-form" onSubmit={onSubmit}>
      <div className="sc-auth-form__head">
        <h1>Join the console</h1>
        <span className="sc-help">Invited as <strong>{invite.email}</strong> · {ROLE_LABEL[invite.role]}</span>
      </div>
      {error && <Banner tone="failed">{error}</Banner>}
      <ProviderLinks invite={token} />
      <label className="sc-fieldset">
        <span className="sc-fieldset__label"><span className="sc-tag">Your name</span></span>
        <input className="sc-input" autoComplete="name" maxLength={120} value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <PasswordField label="Password · 12 characters or more" autoComplete="new-password" minLength={12} value={password} onChange={setPassword} />
      <button className="sc-key sc-key--primary sc-auth-form__submit" type="submit">Create account <Icon name="return" /></button>
      <span className="sc-help">With GitHub or Google, the account&rsquo;s verified email must be {invite.email}.</span>
    </form>
  );
}

interface ForgotPasswordFormProps {
  /** Inside the sign-in card: turn the card back to sign-in. Without it (the /reset/ page), the way
   * back is a link to /login/ and the form names the tab. */
  onBack?: () => void;
  /** The email field, so the card can move focus there when it turns. */
  firstFieldRef?: Ref<HTMLInputElement>;
}

/** "Forgot your password?": a face of the sign-in card, and /reset/ with no token. Asks for a reset
 * link by email; the reply reads the same whether or not the email has an account. */
export function ForgotPasswordForm({ onBack, firstFieldRef }: ForgotPasswordFormProps = {}) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!onBack) document.title = "Reset your password · S.C.O.U.T. Console";
  }, [onBack]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      setSent((await api.requestReset(email.trim())).message);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The link was not sent.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="sc-auth-form" onSubmit={onSubmit}>
      <div className="sc-auth-form__head">
        <h1>Reset your password</h1>
        <span className="sc-help">Enter your team account&rsquo;s email and we&rsquo;ll send a link to choose a new password.</span>
      </div>
      {error && <Banner tone="failed">{error}</Banner>}
      {sent && <Banner tone="ok">{sent}</Banner>}
      <label className="sc-fieldset">
        <span className="sc-fieldset__label"><span className="sc-tag">Email</span></span>
        <input ref={firstFieldRef} className="sc-input" name="reset-email" type="email" autoComplete="username" required value={email}
          onChange={(event) => setEmail(event.target.value)} />
      </label>
      <button className="sc-key sc-key--primary sc-auth-form__submit" type="submit" disabled={busy}>
        {busy ? "Sending…" : sent ? "Send again" : "Send reset link"} <Icon name="return" />
      </button>
      <span className="sc-help">Signed in with Google or GitHub? You don&rsquo;t need a password; use that button on the sign-in page.</span>
      {onBack
        ? <Key className="sc-auth-form__back" icon="chevron-left" onClick={onBack}>Back to sign in</Key>
        : <a className="sc-link" href="/login/">Back to sign in</a>}
    </form>
  );
}

/** /reset/: the request form without a token; with ?token=…, set a new password (every other
 * session ends). */
export function ResetForm() {
  const token = useToken();
  return token ? <SetPasswordForm token={token} /> : <ForgotPasswordForm />;
}

interface SetPasswordFormProps {
  token: string;
}

function SetPasswordForm({ token }: SetPasswordFormProps) {
  const router = useRouter();
  const [check, setCheck] = useState<Check>({ kind: "checking" });
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.resetValid(token).then(
      () => setCheck({ kind: "ok" }),
      (failure: unknown) => setCheck({ kind: "gone", message: failure instanceof Error ? failure.message : "This link is not valid." }),
    );
  }, [token]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const { needs_code: codeNext } = await api.resetPassword(token, password);
      router.replace(codeNext ? "/login/?step=code" : startPath());
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The password was not changed.");
    }
  }

  if (check.kind === "checking") return <span className="sc-tag" aria-busy="true">Checking the link…</span>;
  if (check.kind === "gone") return <InvalidLink title="Link not valid" message={check.message} next={RESET_NEXT} action={RESET_AGAIN} />;
  return (
    <form className="sc-auth-form" onSubmit={onSubmit}>
      <div className="sc-auth-form__head"><h1>Set a new password</h1><span className="sc-help">Saving signs you out on every other device.</span></div>
      {error && <Banner tone="failed">{error}</Banner>}
      <PasswordField label="New password · 12 characters or more" autoComplete="new-password" minLength={12} value={password} onChange={setPassword} />
      <button className="sc-key sc-key--primary sc-auth-form__submit" type="submit">Save and sign in <Icon name="return" /></button>
    </form>
  );
}

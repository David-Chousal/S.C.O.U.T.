"use client";

import { useState, type FormEvent } from "react";
import { useToast } from "@/components/feedback/toaster";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import { Segmented } from "@/components/ui/segmented";
import { api } from "@/lib/api/client";
import type { LinkIssued, Role } from "@/lib/api/types";
import { DeliveryNote } from "./delivery-note";

const ROLES: { value: Role; label: string; detail: string }[] = [
  { value: "guest", label: "Guest", detail: "Sees every page and setting; changes nothing." },
  { value: "member", label: "Member", detail: "Also changes buoy settings, such as the transmit count." },
  { value: "admin", label: "Admin", detail: "Also invites people, sets roles and manages shore stations." },
];

interface InviteDialogProps {
  open: boolean;
  onClose: () => void;
  onInvited: () => void;
}

/** Invite one person: the console emails them the invite. The same single-use link can be copied
 * here as a second way to send it, and is shown outright only when the email did not go out. */
export function InviteDialog({ open, onClose, onInvited }: InviteDialogProps) {
  const { show } = useToast();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [issued, setIssued] = useState<LinkIssued | null>(null);
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLinkShown, setIsLinkShown] = useState(false);
  const isEmailed = issued?.delivery === "sent";

  function close() {
    setEmail("");
    setRole("member");
    setIssued(null);
    setError("");
    setIsLinkShown(false);
    onClose();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;
    setIsSending(true);
    try {
      const result = await api.createInvite(email.trim(), role);
      setIssued(result);
      setError("");
      setIsLinkShown(result.delivery !== "sent");
      if (result.delivery === "sent") show({ tone: "ok", title: `Invite emailed to ${result.email}` });
      onInvited();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The invite was not created.");
    } finally {
      setIsSending(false);
    }
  }

  async function copyLink(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      show({ tone: "ok", title: "Invite link copied" });
    } catch {
      setIsLinkShown(true);
      show({ tone: "failed", title: "Not copied", detail: "Select the link and copy it yourself." });
    }
  }

  return (
    <Dialog open={open} title={issued ? (isEmailed ? "Invite sent" : "Invite not emailed") : "Invite someone"} onClose={close}
      footer={issued ? <><Key icon="copy" onClick={() => copyLink(issued.link)}>Copy link</Key><Key variant="primary" onClick={close}>Done</Key></>
        : <><Key onClick={close}>Cancel</Key><Key type="submit" form="invite-form" variant="primary" disabled={isSending}>{isSending ? "Sending…" : "Send invite"}</Key></>}>
      {issued ? (
        <div className="sc-fieldset">
          {isEmailed
            ? <span role="status">We emailed an invite to <strong>{issued.email}</strong>. It works once, for 7 days.</span>
            : <DeliveryNote delivery={issued.delivery} email={issued.email} />}
          <span className="sc-help">{isEmailed
            ? "If it doesn't arrive, copy the link and send it yourself. You can't get the link again after closing this."
            : "The link works once, for 7 days, and is not shown again."}</span>
          {isLinkShown && <code className="sc-secret">{issued.link}</code>}
        </div>
      ) : (
        <form id="invite-form" className="sc-fieldset" onSubmit={onSubmit}>
          <label className="sc-fieldset">
            <span className="sc-fieldset__label"><span className="sc-tag">Email</span></span>
            <input className="sc-input" type="email" required data-autofocus value={email}
              aria-invalid={error ? true : undefined} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <div className="sc-fieldset">
            <span className="sc-fieldset__label"><span className="sc-tag">Role</span></span>
            <Segmented label="Role" options={ROLES} value={role} onChange={setRole} />
            <span className="sc-help" aria-live="polite">{ROLES.find((option) => option.value === role)?.detail}</span>
          </div>
          {error && <span className="sc-help sc-help--error" role="alert">{error}</span>}
        </form>
      )}
    </Dialog>
  );
}

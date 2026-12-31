"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Banner } from "@/components/feedback/banner";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";

interface AccountDialogProps {
  title: string;
  submitLabel: string;
  formId: string;
  /** Takes something away: a red key, and a centred box on a phone. */
  danger?: boolean;
  onClose: () => void;
  /** Throws when refused: the dialog stays open and says why. */
  onSubmit: (event: FormEvent) => Promise<void>;
  children: ReactNode;
}

/** A dialog around one short form. */
export function AccountDialog({ title, submitLabel, formId, danger = false, onClose, onSubmit, children }: AccountDialogProps) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setProblem("");
    setBusy(true);
    try {
      await onSubmit(event);
    } catch (failure) {
      setProblem(failure instanceof Error ? failure.message : "The console did not answer. Try again.");
      setBusy(false);
    }
  }

  return (
    <Dialog open confirm={danger} title={title} onClose={onClose}
      footer={<><Key onClick={onClose}>Cancel</Key><Key variant={danger ? "danger" : "primary"} type="submit" form={formId} disabled={busy}>{submitLabel}</Key></>}>
      <form className="sc-alert-builder" id={formId} onSubmit={submit}>
        {children}
        {problem && <Banner tone="failed">{problem}</Banner>}
      </form>
    </Dialog>
  );
}

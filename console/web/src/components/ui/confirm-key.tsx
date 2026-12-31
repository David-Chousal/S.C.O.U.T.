"use client";

import { useState, type ReactNode } from "react";
import { Dialog } from "@/components/overlays/dialog";
import type { IconName } from "./icon-paths";
import { Key } from "./key";

interface ConfirmKeyProps {
  /** The key's own label ("Revoke", "Sign out everywhere"). */
  label: string;
  /** The question the dialog asks ("Revoke the token Laptop?"). */
  title: string;
  /** What happens, in a sentence or two. */
  children: ReactNode;
  /** The confirming key in the dialog; red, as every destructive action is. */
  confirmLabel: string;
  onConfirm: () => void | Promise<void>;
  /** The key that opens the dialog: plain, or red when the action itself is destructive. */
  variant?: "default" | "danger";
  size?: "md" | "sm";
  icon?: IconName;
  iconOnly?: boolean;
  locked?: string;
  disabled?: boolean;
}

/** A destructive action behind one click and one confirmation, never a hold (decided 2026-12-08). */
export function ConfirmKey({ label, title, children, confirmLabel, onConfirm, variant = "default", size = "md", icon, iconOnly, locked, disabled }: ConfirmKeyProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  async function confirm() {
    setBusy(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Key variant={variant} size={size} icon={icon} iconOnly={iconOnly} aria-label={iconOnly ? label : undefined} locked={locked} disabled={disabled}
        onClick={() => setOpen(true)}>{label}</Key>
      <Dialog open={open} confirm title={title} onClose={() => setOpen(false)}
        footer={<><Key onClick={() => setOpen(false)}>Cancel</Key><Key variant="danger" onClick={() => void confirm()} disabled={busy} data-autofocus>{confirmLabel}</Key></>}>
        <p>{children}</p>
      </Dialog>
    </>
  );
}

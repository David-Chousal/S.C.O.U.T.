"use client";

import { useToast } from "@/components/feedback/toaster";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";

interface RecoveryCodesDialogProps {
  codes: readonly string[];
  onClose: () => void;
}

/** The ten recovery codes, the only time they are shown. */
export function RecoveryCodesDialog({ codes, onClose }: RecoveryCodesDialogProps) {
  const { show } = useToast();

  async function copy() {
    try {
      await navigator.clipboard.writeText(codes.join("\n"));
      show({ tone: "ok", title: "Codes copied" });
    } catch {
      show({ tone: "failed", title: "Not copied", detail: "Select the codes and copy them yourself." });
    }
  }

  return (
    <Dialog open title="Save your recovery codes" onClose={onClose}
      footer={<><Key onClick={copy}>Copy codes</Key><Key variant="primary" onClick={onClose}>I saved them</Key></>}>
      <p>Two-factor sign-in is on. If you lose your phone, one of these signs you in instead of a code. Each works once.</p>
      <ul className="sc-secret sc-recovery-codes" aria-label="Recovery codes">
        {codes.map((code) => <li key={code}>{code}</li>)}
      </ul>
      <p className="sc-help">They are not shown again. Keep them somewhere other than your phone, such as a password manager.</p>
    </Dialog>
  );
}

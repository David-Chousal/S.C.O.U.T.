"use client";

import { useState } from "react";
import { Banner } from "@/components/feedback/banner";
import { useToast } from "@/components/feedback/toaster";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { ApiToken } from "@/lib/api/types";
import type { IssuedToken } from "./token-secret-dialog";

export interface TokenAction { kind: "replace" | "revoke"; token: ApiToken }

interface TokenActionDialogProps {
  action: TokenAction | null;
  onClose: () => void;
  onReplaced: (issued: IssuedToken) => void;
  onRevoked: () => void;
}

const WORDS = {
  replace: {
    title: (name: string) => `Replace the token ${name}?`, confirm: "Replace token", failed: "Not replaced.",
    body: "You get a new token with the same name, permissions and lifetime. The old one stops working at once, so anything using it needs the new one.",
  },
  revoke: {
    title: (name: string) => `Revoke the token ${name}?`, confirm: "Revoke token", failed: "Not revoked.",
    body: "Anything using it stops working at once. This cannot be undone.",
  },
} as const;

/** Confirms the two things that stop a token working. */
export function TokenActionDialog({ action, onClose, onReplaced, onRevoked }: TokenActionDialogProps) {
  const { show } = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!action) return null;
  const { kind, token } = action;
  const words = WORDS[kind];

  function close() {
    setError("");
    onClose();
  }

  async function confirm() {
    setBusy(true);
    try {
      if (kind === "replace") {
        const issued = await api.replaceToken(token.id);
        onReplaced({ name: issued.name, token: issued.token });
      } else {
        await api.revokeToken(token.id);
        show({ tone: "ok", title: `Revoked ${token.name}`, detail: "Anything using it gets 401 from now on." });
        onRevoked();
      }
      setError("");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The console did not answer.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open confirm title={words.title(token.name)} onClose={close}
      footer={<><Key onClick={close}>Cancel</Key><Key variant="danger" onClick={() => void confirm()} disabled={busy} data-autofocus>{words.confirm}</Key></>}>
      {error && <Banner tone="failed"><strong>{words.failed}</strong> {error}</Banner>}
      <p>{words.body}</p>
    </Dialog>
  );
}

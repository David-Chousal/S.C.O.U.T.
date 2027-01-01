"use client";

import { Banner } from "@/components/feedback/banner";
import { CopyCommand } from "@/components/help/copy-command";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";

export interface IssuedToken { name: string; token: string }

/** A token's secret, the one time it can be seen, and how to put it to use. */
export function TokenSecretDialog({ issued, onClose }: { issued: IssuedToken | null; onClose: () => void }) {
  if (!issued) return null;
  return (
    <Dialog open title={`Token for ${issued.name}`} onClose={onClose}
      footer={<Key variant="primary" onClick={onClose}>Done</Key>}>
      <Banner tone="info" icon="lock"><strong>Copy it now</strong>: it is shown only once.</Banner>
      <CopyCommand what="the token" command={issued.token} />
      <p className="sc-help">To check it works, paste this in a terminal. It answers with your name and what the token can do.</p>
      <CopyCommand what="the check" command={`curl -H "Authorization: Bearer ${issued.token}" ${window.location.origin}/api/v1/me`} />
      <p className="sc-help">Keep it out of Git: the scripts under Start read it from <code>SCOUT_TOKEN</code>.</p>
    </Dialog>
  );
}

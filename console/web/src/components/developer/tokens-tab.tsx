"use client";

import { useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { DelayedSkeleton, LoadFailure } from "@/components/feedback/load-state";
import { ActionMenu } from "@/components/overlays/action-menu";
import { PagedRows } from "@/components/table/paged-table";
import { Ago } from "@/components/ui/ago";
import { Key } from "@/components/ui/key";
import { Segmented } from "@/components/ui/segmented";
import { api } from "@/lib/api/client";
import type { ApiToken, TokenList } from "@/lib/api/types";
import { scopeTitle } from "@/lib/developer/scopes";
import { daysLeft, tokenState } from "@/lib/developer/token-state";
import { plural } from "@/lib/format";
import { useWhen } from "@/lib/preferences-context";
import { lockReason, useSession } from "@/lib/session";
import { useApi } from "@/lib/use-api";
import { NewTokenDialog } from "./new-token-dialog";
import { TokenSecretDialog, type IssuedToken } from "./token-secret-dialog";
import { TokenActionDialog, type TokenAction } from "./token-action-dialog";

type Shown = "current" | "all";

function Expiry({ token, now }: { token: ApiToken; now: number }) {
  const when = useWhen();
  const state = tokenState(token, now);
  if (state === "revoked") return <span className="sc-badge sc-badge--muted">Revoked</span>;
  if (state === "expired") return <span className="sc-badge sc-badge--muted">Expired</span>;
  if (token.expires_at === null) return <>Never</>;
  if (state === "soon") return <span className="sc-badge sc-badge--pending" title={when(token.expires_at)}>In {plural(daysLeft(token.expires_at, now), "day")}</span>;
  return <>{when(token.expires_at)}</>;
}

interface TokenTableProps {
  tokens: ApiToken[];
  now: number;
  locked: string | undefined;
  onAct: (action: TokenAction) => void;
}

function TokenTable({ tokens, now, locked, onAct }: TokenTableProps) {
  return (
    <PagedRows rows={tokens} noun="tokens">
      {(rows) => (
        <table className="sc-table sc-tokens-table">
          <thead><tr><th scope="col">Name</th><th scope="col">Can</th><th scope="col">Last used</th><th scope="col">Expires</th>
            <th scope="col"><span className="sc-visually-hidden">Actions</span></th></tr></thead>
          <tbody>
            {rows.map((token) => (
              <tr key={token.id}>
                <th scope="row">{token.name}</th>
                <td title={token.scopes}>{token.scopes.split(" ").map(scopeTitle).join(", ")}</td>
                <td>{token.last_used_at ? <Ago ms={token.last_used_at} /> : "Never"}</td>
                <td><Expiry token={token} now={now} /></td>
                <td>
                  {!token.revoked_at && (locked
                    ? <Key variant="danger" locked={locked}>Revoke</Key>
                    : <ActionMenu label={`Actions for ${token.name}`} items={[
                      { label: "Replace", icon: "sync", onSelect: () => onAct({ kind: "replace", token }) },
                      { label: "Revoke", icon: "close", danger: true, onSelect: () => onAct({ kind: "revoke", token }) },
                    ]} />)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </PagedRows>
  );
}

/** Developer → Tokens: your personal API tokens. A new or replaced token's secret is shown once, in
 * its own dialog. Revoked tokens stay out of the way under All. */
export function TokensTab() {
  const { user } = useSession();
  const list = useApi<TokenList>(api.tokens);
  const [making, setMaking] = useState(false);
  const [issued, setIssued] = useState<IssuedToken | null>(null);
  const [action, setAction] = useState<TokenAction | null>(null);
  const [shown, setShown] = useState<Shown>("current");
  const [now] = useState(() => Date.now());
  const locked = lockReason(user.role, "tokens.write");

  function onIssued(token: IssuedToken) {
    setMaking(false);
    setAction(null);
    setIssued(token);
    list.reload();
  }

  if (!list.data) return list.error ? <LoadFailure error={list.error} onRetry={list.reload} /> : <DelayedSkeleton rows={3} label="Loading tokens" />;
  const { tokens } = list.data;
  const current = tokens.filter((token) => !token.revoked_at);
  const hasRevoked = current.length < tokens.length;
  const visible = shown === "all" && hasRevoked ? tokens : current;
  return (
    <section className="sc-bay" aria-labelledby="tokens-title">
      <div className="sc-bay__head">
        <h2 className="sc-bay__title" id="tokens-title">Your API tokens</h2>
        <span className="sc-row">
          {hasRevoked && <Segmented<Shown> label="Tokens shown" value={shown} onChange={setShown}
            options={[{ value: "current", label: "Current" }, { value: "all", label: "All" }]} />}
          <Key variant="primary" icon="plus" locked={locked} onClick={() => setMaking(true)}>New token</Key>
        </span>
      </div>
      <p className="sc-help">A token lets a script use the API as you, with your current role. Make one for each script, so you can stop one without stopping the rest.</p>
      {visible.length === 0
        ? <EmptyState status="No tokens" title="No API tokens yet">Make one to read buoy data from a script or a notebook.</EmptyState>
        : <TokenTable tokens={visible} now={now} locked={locked} onAct={setAction} />}
      <NewTokenDialog list={list.data} open={making} onClose={() => setMaking(false)} onCreated={onIssued} />
      <TokenActionDialog action={action} onClose={() => setAction(null)} onReplaced={onIssued}
        onRevoked={() => { setAction(null); list.reload(); }} />
      <TokenSecretDialog issued={issued} onClose={() => setIssued(null)} />
    </section>
  );
}

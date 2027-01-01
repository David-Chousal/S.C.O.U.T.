"use client";

import { useState, type FormEvent } from "react";
import { Banner } from "@/components/feedback/banner";
import { Dialog } from "@/components/overlays/dialog";
import { Key } from "@/components/ui/key";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api/client";
import type { TokenList } from "@/lib/api/types";
import { SCOPE_INFO, scopeTitle } from "@/lib/developer/scopes";
import type { IssuedToken } from "./token-secret-dialog";

const READ = ["read:telemetry"];
const DEFAULT_DAYS = 30;

interface NewTokenDialogProps {
  /** `scopes` holds only those this person's role can use (worker/tokens.js). */
  list: TokenList;
  open: boolean;
  onClose: () => void;
  onCreated: (issued: IssuedToken) => void;
}

/** Name a token, say what it can do and for how long. Reading is picked already: it is what nearly
 * every script needs. */
export function NewTokenDialog({ list, open, onClose, onCreated }: NewTokenDialogProps) {
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState<string[]>(READ);
  const [days, setDays] = useState(DEFAULT_DAYS);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function reset() {
    setName("");
    setScopes(READ);
    setDays(DEFAULT_DAYS);
    setError("");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const { token } = await api.createToken(name.trim(), scopes, days);
      onCreated({ name: name.trim(), token });
      reset();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The console did not answer.");
    } finally {
      setSaving(false);
    }
  }

  const toggle = (scope: string) => setScopes((now) => (now.includes(scope) ? now.filter((s) => s !== scope) : [...now, scope]));
  const close = () => { reset(); onClose(); };
  return (
    <Dialog open={open} title="New API token" onClose={close}
      footer={<><Key onClick={close}>Cancel</Key><Key type="submit" form="api-token-form" variant="primary"
        disabled={saving || scopes.length === 0 || !name.trim()}>{saving ? "Creating…" : "Create token"}</Key></>}>
      <form id="api-token-form" className="sc-fieldset sc-token-card" onSubmit={onSubmit}>
        {error && <Banner tone="failed"><strong>Not created.</strong> {error}</Banner>}
        <label className="sc-fieldset">
          <span className="sc-fieldset__label"><span className="sc-tag">Token name</span></span>
          <input className="sc-input" maxLength={60} required placeholder="e.g. analysis notebook" value={name} data-autofocus
            onChange={(event) => setName(event.target.value)} />
        </label>
        <fieldset className="sc-settings-choices">
          <legend className="sc-tag">What it can do</legend>
          {list.scopes.map((scope) => (
            <label key={scope} className="sc-token-scope">
              <input type="checkbox" checked={scopes.includes(scope)} onChange={() => toggle(scope)} />
              <span className="sc-token-scope__text">
                <span>{scopeTitle(scope)} <code className="sc-help">{scope}</code></span>
                <span className="sc-help">{SCOPE_INFO[scope]?.detail}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="sc-fieldset">
          <span className="sc-fieldset__label"><label className="sc-tag" htmlFor="token-expiry">Expires after</label></span>
          <Select id="token-expiry" value={days} onChange={setDays}
            options={list.expiryDays.map((d) => ({ value: d, label: d === 0 ? "Never" : `${d} days` }))} />
        </div>
      </form>
    </Dialog>
  );
}

"use client";

import { useId, useState, type FormEvent } from "react";
import { useToast } from "@/components/feedback/toaster";
import { SettingsRow, SettingsSection } from "@/components/settings/settings-card";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { AccountView } from "@/lib/api/types";
import { dayMonth } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/session";
import { AccountDialog } from "./account-dialog";

const MAX_NAME = 80;

const ROLE_HELP = {
  guest: "Sees every page and changes nothing.",
  member: "Also changes buoy settings, sets alerts and makes reports.",
  admin: "Also manages people, buoys, stations and firmware.",
} as const;

interface ProfileSectionProps {
  account: AccountView["account"];
  onChanged: () => void;
}

/** Your name, which you can change, and what only an admin can: your email and role. */
export function ProfileSection({ account, onChanged }: ProfileSectionProps) {
  const [editing, setEditing] = useState(false);
  return (
    <SettingsSection title="Profile" about="How the team sees you in the console. Your email can't be changed.">
      <SettingsRow title="Name" help={account.name || "No name yet"}>
        {!account.self_signup && <Key size="sm" onClick={() => setEditing(true)}>Edit name</Key>}
      </SettingsRow>
      <SettingsRow title="Email" help={account.email} />
      <SettingsRow title="Role" inline help={ROLE_HELP[account.role]}><span className="sc-setrow__value">{ROLE_LABEL[account.role]}</span></SettingsRow>
      <SettingsRow title="Joined" inline><span className="sc-setrow__value">{dayMonth(account.created_at)}</span></SettingsRow>
      {editing && <NameDialog name={account.name} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); onChanged(); }} />}
    </SettingsSection>
  );
}

function NameDialog({ name, onClose, onSaved }: { name: string; onClose: () => void; onSaved: () => void }) {
  const { show } = useToast();
  const formId = useId();
  const [typed, setTyped] = useState(name);

  async function save(event: FormEvent) {
    event.preventDefault();
    await api.renameSelf(typed);
    show({ tone: "ok", title: "Name saved" });
    onSaved();
  }

  return (
    <AccountDialog title="Edit name" submitLabel="Save name" formId={formId} onClose={onClose} onSubmit={save}>
      <label className="sc-fieldset">
        <span className="sc-fieldset__label"><span className="sc-tag">Name</span></span>
        <input className="sc-input" required maxLength={MAX_NAME} autoComplete="name" data-autofocus value={typed}
          onChange={(event) => setTyped(event.target.value)} />
      </label>
      <p className="sc-help">The team sees it on the Team page, in Activity and on emails you send from the console.</p>
    </AccountDialog>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { useToast } from "@/components/feedback/toaster";
import { Key } from "@/components/ui/key";
import { api } from "@/lib/api/client";
import type { Buoy } from "@/lib/api/types";
import { GUEST_LOCK } from "@/lib/session";
import { SettingsRow } from "./settings-card";

/** The buoy's name in the console, saved on its own: it never goes to the buoy. */
export function BuoyNameRow({ buoy, canEdit, onSaved }: { buoy: Buoy; canEdit: boolean; onSaved: () => void }) {
  const { show } = useToast();
  const [label, setLabel] = useState(buoy.label);
  const [saving, setSaving] = useState(false);
  const id = `buoy-${buoy.buoy_id}-label`;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.renameBuoy(buoy.buoy_id, label.trim());
      show({ tone: "ok", title: `Renamed buoy ${buoy.buoy_id} to ${label.trim()}` });
      onSaved();
    } catch (failure) {
      show({ tone: "failed", title: "Not renamed", detail: failure instanceof Error ? failure.message : undefined });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <SettingsRow title="Name in the console" htmlFor={id} help="The buoy keeps its ID.">
        <span className="sc-rename">
          <input id={id} className="sc-input" maxLength={40} required value={label} aria-describedby={`${id}-help`} onChange={(event) => setLabel(event.target.value)} />
          <Key type="submit" disabled={saving || label.trim() === buoy.label} locked={canEdit ? undefined : GUEST_LOCK}>{saving ? "Saving…" : "Save name"}</Key>
        </span>
      </SettingsRow>
    </form>
  );
}

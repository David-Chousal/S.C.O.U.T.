"use client";

import { useId } from "react";
import type { ThemeChoice } from "@/lib/preferences";

const THEMES: readonly { value: ThemeChoice; label: string; schemes: readonly ("light" | "dark")[] }[] = [
  { value: "light", label: "Light", schemes: ["light"] },
  { value: "dark", label: "Dark", schemes: ["dark"] },
  { value: "system", label: "System", schemes: ["light", "dark"] },
];

/** Light, Dark or System, each with a small picture of the page; System shows half of each. */
export function ThemePicker({ value, onChange }: { value: ThemeChoice; onChange: (theme: ThemeChoice) => void }) {
  const name = useId();
  return (
    <div className="sc-themes" role="radiogroup" aria-label="Theme">
      {THEMES.map((theme) => (
        <label key={theme.value} className="sc-themes__choice">
          <input type="radio" className="sc-visually-hidden" name={name} checked={value === theme.value} onChange={() => onChange(theme.value)} />
          <span className="sc-themes__preview" aria-hidden="true">
            {theme.schemes.map((scheme) => <span key={scheme} data-scheme={scheme}><i /><i /><i /></span>)}
          </span>
          {theme.label}
        </label>
      ))}
    </div>
  );
}

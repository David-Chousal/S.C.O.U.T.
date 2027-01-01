"use client";

import { createContext, useContext } from "react";
import { hoverTime, hoverTimeLocal, proseTime, proseTimeLocal } from "./format";
import { DEFAULT_PREFERENCES, type Preferences } from "./preferences";

interface PreferencesValue {
  preferences: Preferences;
  /** Change some preferences; applied at once and saved for this browser. */
  update: (change: Partial<Preferences>) => void;
  /** False when this browser refused to store them (they still apply until the page closes). */
  stored: boolean;
}

export const PreferencesContext = createContext<PreferencesValue>({
  preferences: DEFAULT_PREFERENCES,
  update: () => undefined,
  stored: true,
});

export function usePreferences(): PreferencesValue {
  return useContext(PreferencesContext);
}

/** A time in the zone this browser asked for, labelled: "18 Nov 2026 21:03 UTC". A missing time is a dash. */
export function useWhen(): (ms: number | null | undefined) => string {
  const { preferences } = usePreferences();
  const format = preferences.time === "local" ? (ms: number) => hoverTimeLocal(ms) : hoverTime;
  return (ms) => (ms ? format(ms) : "—");
}

/** The same choice inside a sentence: "Wed 18 Nov 2026, 21:03 UTC". */
export function useProseTime(): (ms: number) => string {
  const { preferences } = usePreferences();
  return preferences.time === "local" ? (ms) => proseTimeLocal(ms) : proseTime;
}

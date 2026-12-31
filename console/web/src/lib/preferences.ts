// Page preferences: per browser, not per account. They change only how this browser shows the
// console (theme, how times read, keyboard shortcuts), so they live in localStorage, and every
// read and write tolerates storage being blocked (private windows, strict settings).

export type ThemeChoice = "light" | "dark" | "system";
export type TimeChoice = "utc" | "local";

export type MotionChoice = "system" | "reduced";
export type DensityChoice = "comfortable" | "compact";
export type StartPage = "dashboard" | "fleet" | "readings" | "activity";

export interface Preferences {
  theme: ThemeChoice;
  time: TimeChoice;
  shortcuts: boolean;
  motion: MotionChoice;
  /** How tall table rows are. */
  density: DensityChoice;
  /** Where signing in, and the bare address, lands. */
  start: StartPage;
  /** Fleet and Stations reload themselves while open. */
  refresh: boolean;
}

const START_PAGES: readonly StartPage[] = ["dashboard", "fleet", "readings", "activity"];

export const STORAGE_KEY = "scout-console-preferences";
export const DEFAULT_PREFERENCES: Preferences = {
  theme: "light", time: "utc", shortcuts: false, motion: "system", density: "comfortable", start: "dashboard", refresh: true,
};

export function parsePreferences(raw: string | null): Preferences {
  if (!raw) return DEFAULT_PREFERENCES;
  try {
    const value = JSON.parse(raw) as Partial<Preferences>;
    return {
      theme: value.theme === "dark" || value.theme === "system" ? value.theme : "light",
      time: value.time === "local" ? "local" : "utc",
      shortcuts: value.shortcuts === true,
      motion: value.motion === "reduced" ? "reduced" : "system",
      density: value.density === "compact" ? "compact" : "comfortable",
      start: START_PAGES.find((page) => page === value.start) ?? "dashboard",
      refresh: value.refresh !== false,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function loadPreferences(): Preferences {
  try {
    return parsePreferences(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

/** Save, and report whether this browser kept it (false when storage is blocked). */
export function savePreferences(preferences: Preferences): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}

/** Light and dark pin the theme; system removes the pin so the OS setting decides. */
export function applyTheme(theme: ThemeChoice, root: HTMLElement = document.documentElement): void {
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

/** Motion and row height, as attributes the styles read (base.css, data-table.css). */
export function applyDisplay({ motion, density }: Pick<Preferences, "motion" | "density">, root: HTMLElement = document.documentElement): void {
  root.toggleAttribute("data-reduced-motion", motion === "reduced");
  root.toggleAttribute("data-compact", density === "compact");
}

/** The page this browser starts on. */
export const startPath = (): string => `/${loadPreferences().start}/`;

/** The signed-out pages (sign-in, invite, reset, an alert's turn-off link, privacy, terms) are always light,
 * whatever theme the reader saved (David, 2026-12-10): they share one white frame with the ocean
 * panel, and someone signed out has no theme of their own yet. */
const SIGNED_OUT_PATH = /^\/(login|invite|reset|alerts\/off|privacy|terms)(\/|$)/;

export function isSignedOutPath(path: string): boolean {
  return SIGNED_OUT_PATH.test(path);
}

/** Runs in <head> before the first paint (inline, given the page's nonce by the Worker), so a
 * saved dark or system choice never flashes light first, and a signed-out page never flashes dark.
 * Kept tiny and dependency-free. */
export const THEME_BOOT_SCRIPT =
  `try{if(!${SIGNED_OUT_PATH.toString()}.test(location.pathname)){` +
  `var p=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)})||"{}");` +
  `if(p.theme==="dark")document.documentElement.setAttribute("data-theme","dark");` +
  `else if(p.theme==="system")document.documentElement.removeAttribute("data-theme")}}catch(e){}`;

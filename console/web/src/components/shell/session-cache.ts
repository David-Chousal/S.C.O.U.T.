import type { Session } from "@/lib/api/types";

// Each page mounts its own AppShell, so moving between pages would re-check the session and
// blank the shell every time. The last session answer is kept here, and in this tab's
// sessionStorage so a full page load renders the shell straight away too; every page still
// re-checks in the background (audit 1, D14). It holds the name and role the page shows, never a
// credential: the cookie stays HttpOnly.
const KEY = "scout-console-session";
let lastSession: Session | null = null;

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    // Storage can be blocked (private modes, policies); the in-memory copy still works.
    return null;
  }
}

/** The last session answer, or null. The same object comes back until it changes. */
export function cachedSession(): Session | null {
  if (lastSession) return lastSession;
  const text = storage()?.getItem(KEY) ?? null;
  if (text === null) return null;
  try {
    lastSession = JSON.parse(text) as Session;
  } catch {
    storage()?.removeItem(KEY);
  }
  return lastSession;
}

export function rememberSession(session: Session | null): void {
  lastSession = session;
  if (session) storage()?.setItem(KEY, JSON.stringify(session));
  else storage()?.removeItem(KEY);
}

/** Drop the cached session, so the next page re-checks it; call after signing out. */
export function forgetSession(): void {
  rememberSession(null);
}

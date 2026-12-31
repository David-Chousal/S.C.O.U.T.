"use client";

// The signed-in user for every console page, and what their role may change. `can` mirrors
// console/worker/roles.js so controls render disabled for a role that cannot use them; the Worker
// still checks every write, so this is a courtesy, never the guard.

import { createContext, useContext } from "react";
import type { Role, Session } from "./api/types";

export type Action = "card.import" | "problems.write" | "fieldlog.write" | "settings.write" | "buoys.add" | "invites.write" | "users.role" | "users.reset" | "users.disable" | "devices.write" | "tokens.write" | "reports.write" | "reports.default" | "dashboards.write" | "storage.read" | "alerts.write" | "firmware.write";

const RANK: Record<Role, number> = { guest: 0, member: 1, admin: 2 };
const NEEDS: Record<Action, Role> = {
  "settings.write": "member",
  "tokens.write": "member",
  "reports.write": "member",
  "reports.default": "admin",
  "dashboards.write": "member",
  "alerts.write": "member",
  "fieldlog.write": "member",
  "card.import": "member",
  "problems.write": "member",
  "buoys.add": "admin",
  "invites.write": "admin",
  "users.role": "admin",
  "users.reset": "admin",
  "users.disable": "admin",
  "devices.write": "admin",
  "storage.read": "admin",
  "firmware.write": "admin",
};

export const ROLE_LABEL: Record<Role, string> = { admin: "Admin", member: "Member", guest: "Guest · view only" };

export function can(role: Role, action: Action): boolean {
  return RANK[role] >= RANK[NEEDS[action]];
}

/** Why this role cannot do `action`, in words for the person, or undefined when it can. Controls
 * stay enabled and say this when used, rather than sitting disabled with no reason (decided
 * 2026-12-03; audit 1, exec #7 and A5). The Worker still refuses every write it should. */
/** What a guest is told by controls whose permission arrives as a member-level boolean. */
export const GUEST_LOCK = "Guests can look but not change anything.";

export function lockReason(role: Role, action: Action): string | undefined {
  if (can(role, action)) return undefined;
  return role === "guest"
    ? GUEST_LOCK
    : `This needs the ${NEEDS[action]} role. Ask an ${NEEDS[action] === "admin" ? "admin" : "team member"}.`;
}

/** The role an action needs, for the "view only" note. */
export function needs(action: Action): Role {
  return NEEDS[action];
}

export const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession must be used inside <AppShell>.");
  return session;
}

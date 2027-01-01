import type { ApiToken } from "@/lib/api/types";

const DAY_MS = 24 * 3600 * 1000;
/** A week is enough notice to replace a token before the script using it stops. */
const SOON_MS = 7 * DAY_MS;

export type TokenState = "active" | "soon" | "expired" | "revoked";

export function tokenState(token: Pick<ApiToken, "expires_at" | "revoked_at">, now: number): TokenState {
  if (token.revoked_at) return "revoked";
  if (token.expires_at === null) return "active";
  if (token.expires_at <= now) return "expired";
  return token.expires_at - now <= SOON_MS ? "soon" : "active";
}

/** Whole days left, counting today as one: never "0 days" while it still works. */
export const daysLeft = (expiresAt: number, now: number): number => Math.max(1, Math.ceil((expiresAt - now) / DAY_MS));

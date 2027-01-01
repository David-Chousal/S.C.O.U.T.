// The nightly backup's age, from its name: backups/2026-10-31.sql.gz is written at 10:30 UTC that day
// (worker/backup.js, wrangler.toml).

const HOUR_MS = 3600 * 1000;
/** A day between backups, and two hours for a late one. */
const OVERDUE_MS = 26 * HOUR_MS;

export function backupTime(key: string): number | null {
  const day = /^backups\/(\d{4}-\d{2}-\d{2})\.sql\.gz$/.exec(key)?.[1];
  const at = day ? Date.parse(`${day}T10:30:00Z`) : NaN;
  return Number.isNaN(at) ? null : at;
}

export const isOverdue = (at: number, now: number): boolean => now - at > OVERDUE_MS;

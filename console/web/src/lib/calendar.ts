// A month calendar's arithmetic, in whole UTC days written "2026-12-08", the form every range in
// the console already uses. Pure, so the picker's grid is tested without rendering.

export interface Month { year: number; month: number }

const DAY_MS = 24 * 3600 * 1000;

export const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const msOf = (day: string) => Date.parse(`${day}T00:00:00Z`);

/** Today as a UTC day. */
export const todayUtc = (now: number = Date.now()): string => dayOf(now);

export const monthOf = (day: string): Month => ({ year: Number(day.slice(0, 4)), month: Number(day.slice(5, 7)) - 1 });

/** The day `days` after (or before) this one. */
export const addDays = (day: string, days: number): string => dayOf(msOf(day) + days * DAY_MS);

export function addMonths({ year, month }: Month, months: number): Month {
  const index = year * 12 + month + months;
  return { year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 };
}

/** A month `months` away that stays within the years `first` to `last`: past December of the last
 * year it wraps to January of the first, and before January of the first to December of the last. */
export function stepMonth(month: Month, months: number, first: number, last: number): Month {
  const span = (last - first + 1) * 12;
  const index = (((month.year - first) * 12 + month.month + months) % span + span) % span;
  return { year: first + Math.floor(index / 12), month: index % 12 };
}

/** Six whole weeks, Sunday first, that hold the month: the same height every month. */
export function monthGrid({ year, month }: Month): string[] {
  const first = Date.UTC(year, month, 1);
  const start = first - new Date(first).getUTCDay() * DAY_MS;
  return Array.from({ length: 42 }, (_, i) => dayOf(start + i * DAY_MS));
}

export const inMonth = (day: string, { year, month }: Month): boolean => monthOf(day).year === year && monthOf(day).month === month;

/** The two ends in order, however they were picked. */
export const ordered = (a: string, b: string): [string, string] => (a <= b ? [a, b] : [b, a]);

/** "Tuesday, 8 December 2026", for a day key's accessible name. */
export function dayName(day: string): string {
  const date = new Date(msOf(day));
  const weekday = date.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
  return `${weekday}, ${date.getUTCDate()} ${MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

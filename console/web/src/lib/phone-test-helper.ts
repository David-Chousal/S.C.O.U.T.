import { vi } from "vitest";

/** Makes every media query match (a phone), or none. Undo with vi.unstubAllGlobals(). */
export function stubPhone(isPhone = true): void {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: isPhone, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
}

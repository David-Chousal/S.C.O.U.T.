import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

/** The key's proportions (ADR-0019 addendum, 2026-12-30). jsdom does no layout, so read the CSS. */
const styles = (file: string) => readFileSync(resolve(process.cwd(), "src/styles", file), "utf8");
const KEY = styles("components/key.css");
const TOKENS = styles("tokens.css");

describe("key styles", () => {
  test("pads both sides alike, so the label sits in the middle", () => {
    expect(KEY).toMatch(/^\.sc-key \{[^}]*padding: 0 var\(--space-3\) var\(--space-0-5\);/m);
  });

  test("tightens the right side only for a key that shows a keycap", () => {
    expect(KEY).toMatch(/^\.sc-key:where\(:has\(kbd\)\) \{ padding-right: var\(--space-2\); \}/m);
  });

  test("draws a 2 px lip in every theme", () => {
    const lips = [...TOKENS.matchAll(/--bevel(?:-primary)?: inset 0 (-?\d+px)/g)].map((match) => match[1]);
    expect(lips.length).toBeGreaterThan(0);
    expect(new Set(lips)).toEqual(new Set(["-2px"]));
  });
});

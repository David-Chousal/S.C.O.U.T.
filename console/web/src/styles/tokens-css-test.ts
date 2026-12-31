import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";
import { buildTokensCss } from "../../scripts/build-tokens.mjs";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");

test("the committed tokens.css is what `npm run tokens` generates from tokens.json", () => {
  expect(read("src/styles/tokens.css")).toBe(buildTokensCss(JSON.parse(read("design/tokens.json"))));
});

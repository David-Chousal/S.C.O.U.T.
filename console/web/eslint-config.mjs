import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { controlSize } from "./eslint-console-controls.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.tsx"],
    // The signed-out cards use the standard size; the shared controls pass their own size through.
    ignores: ["src/**/*-test.tsx", "src/components/auth/**", "src/components/ui/confirm-key.tsx", "src/components/ui/key.tsx"],
    plugins: { console: { rules: { "control-size": controlSize } } },
    rules: { "console/control-size": "error" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;

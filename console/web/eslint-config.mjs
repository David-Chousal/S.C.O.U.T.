import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // One dropdown (CLAUDE.md standing rule 11). Sizes need no rule: Key, Select and Segmented have only one.
    files: ["src/**/*.tsx"],
    ignores: ["src/components/ui/select.tsx", "src/components/ui/multi-filter.tsx", "src/components/ui/range-picker.tsx", "src/components/reports/builder/report-toolbar.tsx"],
    rules: {
      "no-restricted-syntax": ["error",
        { selector: "JSXOpeningElement[name.name='select']", message: "Use <Select> from components/ui/select.tsx, the console's one dropdown (CLAUDE.md rule 11)." },
        { selector: "JSXAttribute[name.name='className'] Literal[value=/sc-input--select/]", message: "Use <Select> instead of drawing a dropdown by hand (CLAUDE.md rule 11)." },
        { selector: "JSXElement[openingElement.name.name='Dialog'] JSXElement[openingElement.name.name='form'] JSXOpeningElement[name.name='Key']:has(JSXAttribute[name.name='type'] > Literal[value='submit'])", message: "A dialog's submit button goes in its footer, with Cancel before it: footer={…} and form=\"the form's id\" (CLAUDE.md rule 11)." },
      ],
    },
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

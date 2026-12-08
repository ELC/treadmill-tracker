import js from "@eslint/js";
import path from "node:path";
import { fileURLToPath } from "node:url";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

import { customRulesPlugin } from "./custom-rules.js";

const tsconfigRootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

/** @type {import('eslint').Linter.Config} */
export const appTypescriptBlock = {
  files: ["**/*.{ts,tsx}"],
  extends: [
    js.configs.recommended,
    ...tseslint.configs.recommendedTypeChecked,
  ],
  languageOptions: {
    parserOptions: {
      projectService: true,
      tsconfigRootDir,
    },
  },
  plugins: {
    "react-hooks": reactHooks,
    "react-refresh": reactRefresh,
    "treadmill-tracker": customRulesPlugin,
  },
  rules: {
    ...reactHooks.configs.recommended.rules,
    "react-refresh/only-export-components": [
      "warn",
      { allowConstantExport: true },
    ],
    "no-restricted-syntax": [
      "error",
      {
        selector: "CallExpression > AwaitExpression",
        message:
          "Do not await inside a call's arguments. Assign `const result = await ...;` first, then use it.",
      },
      {
        selector: "MemberExpression > AwaitExpression.object",
        message:
          "Do not use `(await x).prop`. Assign `const result = await x;` first.",
      },
      {
        selector: ":matches(BinaryExpression, LogicalExpression, UnaryExpression) > AwaitExpression",
        message:
          "Do not await inside an expression. Assign `const result = await ...;` first.",
      },
    ],
    "treadmill-tracker/bem-class-name": "off",
    "treadmill-tracker/css-module-class-name": "error",
    "treadmill-tracker/css-module-export-key": "error",
    "treadmill-tracker/scss-style-import": "error",
    "treadmill-tracker/feature-boundaries": "error",
  },
};

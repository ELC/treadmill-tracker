import { plainParser } from "./plain-parser.js";
import { customRulesPlugin } from "./custom-rules.js";

/** @type {import('eslint').Linter.Config} */
/** @type {import('eslint').Linter.Config} */
export const scssBemBlock = {
  files: ["**/*.module.scss"],
  ignores: ["src/shared/styles/**", "src/index.scss"],
  languageOptions: {
    parser: plainParser,
  },
  plugins: {
    "treadmill-tracker": customRulesPlugin,
  },
  rules: {
    "treadmill-tracker/scss-bem": "error",
    "treadmill-tracker/scss-tokens": "error",
    "treadmill-tracker/scss-type-scale": "error",
    "treadmill-tracker/feature-boundaries": "error",
  },
};

/** @type {import('eslint').Linter.Config} */
export const scssTokensColorBlock = {
  files: ["src/shared/styles/tokens.scss"],
  languageOptions: {
    parser: plainParser,
  },
  plugins: {
    "treadmill-tracker": customRulesPlugin,
  },
  rules: {
    "treadmill-tracker/scss-color-format": "error",
  },
};

/** @type {import('eslint').Linter.Config} */
export const scssLayoutBlock = {
  files: ["**/*.scss"],
  ignores: ["src/index.scss"],
  languageOptions: {
    parser: plainParser,
  },
  plugins: {
    "treadmill-tracker": customRulesPlugin,
  },
  rules: {
    "treadmill-tracker/scss-layout": "error",
  },
};

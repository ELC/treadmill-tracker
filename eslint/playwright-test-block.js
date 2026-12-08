/** Playwright tests use `use` as a fixture callback — not React hooks. */
/** @type {import('eslint').Linter.Config} */
export const playwrightTestBlock = {
  files: ["**/tests/**/*.ts"],
  rules: {
    "react-hooks/rules-of-hooks": "off",
    "react-refresh/only-export-components": "off",
    "treadmill-tracker/bem-class-name": "off",
    "treadmill-tracker/playwright-test-id-locators": "error",
  },
};

/** Specs: behaviour only, through view/driver fixtures. */
/** @type {import('eslint').Linter.Config} */
export const playwrightSpecBlock = {
  files: ["**/tests/**/*.spec.ts"],
  rules: {
    "treadmill-tracker/playwright-spec-behaviour-only": "error",
  },
};

/** Views, drivers, fixtures: report state, never assert. */
/** @type {import('eslint').Linter.Config} */
export const playwrightViewBlock = {
  files: ["**/tests/**/*.ts"],
  ignores: ["**/tests/**/*.spec.ts"],
  rules: {
    "treadmill-tracker/playwright-view-no-expect": "error",
  },
};

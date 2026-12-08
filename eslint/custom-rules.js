import { bemClassNameRule } from "./rules/bem-class-name.js";
import { cssModuleClassNameRule } from "./rules/css-module-class-name.js";
import { cssModuleExportKeyRule } from "./rules/css-module-export-key.js";
import { featureBoundariesRule } from "./rules/feature-boundaries.js";
import { playwrightSpecBehaviourOnlyRule } from "./rules/playwright-spec-behaviour-only.js";
import { playwrightTestIdLocatorsRule } from "./rules/playwright-test-id-locators.js";
import { playwrightViewNoExpectRule } from "./rules/playwright-view-no-expect.js";
import { scssBemRule } from "./rules/scss-bem.js";
import { scssLayoutRule } from "./rules/scss-layout.js";
import { scssStyleImportRule } from "./rules/scss-style-import.js";
import { scssColorFormatRule } from "./rules/scss-color-format.js";
import { scssTokensRule } from "./rules/scss-tokens.js";
import { scssTypeScaleRule } from "./rules/scss-type-scale.js";

/** @type {import('eslint').Linter.Config[]} */
export const customRuleBlocks = [];

/** Local plugin for project-specific rules. */
export const customRulesPlugin = {
  rules: {
    "bem-class-name": bemClassNameRule,
    "css-module-class-name": cssModuleClassNameRule,
    "css-module-export-key": cssModuleExportKeyRule,
    "scss-style-import": scssStyleImportRule,
    "scss-bem": scssBemRule,
    "scss-layout": scssLayoutRule,
    "scss-tokens": scssTokensRule,
    "scss-color-format": scssColorFormatRule,
    "scss-type-scale": scssTypeScaleRule,
    "playwright-test-id-locators": playwrightTestIdLocatorsRule,
    "playwright-spec-behaviour-only": playwrightSpecBehaviourOnlyRule,
    "playwright-view-no-expect": playwrightViewNoExpectRule,
    "feature-boundaries": featureBoundariesRule,
  },
};

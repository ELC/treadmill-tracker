import fs from "node:fs";
import path from "node:path";

import scss from "postcss-scss";

import {
  bemAmpersandCore,
  BEM_AMPERSAND_SUFFIX,
  BEM_ROOT_SELECTOR,
} from "./bem-utils.js";

function kebabToCamel(value) {
  return value.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}

/** Maps a full BEM class to vite `camelCaseOnly` CSS module export keys. */
export function classNameToExportKey(className) {
  const chunks = className.split(/(?:__|--)/u);
  let result = "";
  for (let index = 0; index < chunks.length; index += 1) {
    const chunk = kebabToCamel(chunks[index]);
    if (index === 0) {
      result = chunk;
    } else {
      result += chunk.charAt(0).toUpperCase() + chunk.slice(1);
    }
  }
  return result;
}

/** @param {import('postcss').Rule} rule */
function walkScssRule(rule, prefix, names) {
  names.add(prefix);

  for (const child of rule.nodes ?? []) {
    if (child.type !== "rule") {
      continue;
    }
    for (const selector of child.selectors) {
      const trimmed = selector.trim();
      if (!trimmed.startsWith("&")) {
        continue;
      }
      const core = bemAmpersandCore(trimmed);
      if (!BEM_AMPERSAND_SUFFIX.test(core)) {
        continue;
      }
      const fullClass = `${prefix}${core.slice(1)}`;
      names.add(fullClass);
      walkScssRule(child, fullClass, names);
    }
  }
}

/** @param {string} scssText */
export function collectExportKeysFromScss(scssText) {
  const root = scss.parse(scssText);
  const rootRules = root.nodes.filter((node) => node.type === "rule");
  if (rootRules.length !== 1) {
    return null;
  }
  const mainRule = rootRules[0];
  const rootSelector = mainRule.selectors[0] ?? "";
  if (!BEM_ROOT_SELECTOR.test(rootSelector)) {
    return null;
  }
  const block = rootSelector.slice(1);
  const classNames = new Set();
  walkScssRule(mainRule, block, classNames);
  const keys = new Set();
  for (const className of classNames) {
    keys.add(classNameToExportKey(className));
  }
  return keys;
}

const keyCache = new Map();

/** @param {string} moduleScssPath */
export function exportKeysForModuleFile(moduleScssPath) {
  const cached = keyCache.get(moduleScssPath);
  if (cached) {
    return cached;
  }
  let keys = null;
  try {
    const text = fs.readFileSync(moduleScssPath, "utf8");
    keys = collectExportKeysFromScss(text);
  } catch {
    keys = null;
  }
  keyCache.set(moduleScssPath, keys);
  return keys;
}

/** @param {string} tsFilePath @param {string} specifier */
export function resolveModuleScssPath(tsFilePath, specifier) {
  if (!specifier.endsWith(".module.scss")) {
    return null;
  }
  const dir = path.dirname(tsFilePath);
  const withoutExt = specifier.replace(/\.module\.scss$/u, ".module.scss");
  return path.resolve(dir, withoutExt);
}
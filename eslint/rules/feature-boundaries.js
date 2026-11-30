import path from "node:path";

const SHARED_ALIASES = new Set([
  "@shared/data",
  "@shared/services",
  "@shared/shell",
]);
const APP_ALLOWED_ALIASES = new Set([
  "@shared/data",
  "@shared/shell",
  "@features",
]);
const FEATURE_ALLOWED_ALIASES = new Set(["@shared/data", "@shared/shell"]);
const TEST_SUPPORT_ALIAS = "@tests/support";

/** @param {string} posixPath */
function normalizePosix(posixPath) {
  return posixPath.split(path.sep).join("/");
}

/**
 * @param {string} fromDirPosix
 * @param {string} specifier
 * @returns {string | null}
 */
function resolveRelativeSpecifier(fromDirPosix, specifier) {
  if (!specifier.startsWith(".")) {
    return null;
  }
  const joined = normalizePosix(path.resolve(fromDirPosix, specifier));
  return joined;
}

/**
 * @param {string} filePathPosix
 * @returns {"app" | "shared" | "features-index" | "feature" | "tests" | "other"}
 */
function classifyFile(filePathPosix) {
  const normalized = normalizePosix(filePathPosix);
  if (normalized.includes("/src/app/") || normalized.endsWith("/src/app")) {
    return "app";
  }
  if (
    normalized.endsWith("/src/features/index.ts") ||
    normalized.endsWith("/src/features/index.tsx")
  ) {
    return "features-index";
  }
  const featureMatch = /\/src\/features\/([^/]+)\//u.exec(normalized);
  if (featureMatch) {
    return "feature";
  }
  if (normalized.includes("/src/shared/")) {
    return "shared";
  }
  if (normalized.includes("/tests/")) {
    return "tests";
  }
  return "other";
}

/**
 * @param {string} resolvedTargetPosix
 * @returns {string | null}
 */
function featureIdFromPath(resolvedTargetPosix) {
  const match = /\/src\/features\/([^/]+)\//u.exec(resolvedTargetPosix);
  return match ? match[1] : null;
}

/**
 * @param {import('eslint').Rule.RuleContext} context
 * @param {string} specifier
 * @param {import('eslint').AST.Token | import('eslint').AST.Node} reportNode
 */
function checkImport(context, specifier, reportNode) {
  const filename = context.filename;
  const filePosix = normalizePosix(path.resolve(filename));
  const fileDirPosix = normalizePosix(path.dirname(filePosix));
  const layer = classifyFile(filePosix);

  if (layer === "other") {
    return;
  }

  const report = (messageId, data = {}) => {
    context.report({ node: reportNode, messageId, data });
  };

  if (specifier.startsWith("@shared/")) {
    const aliasRoot = specifier.split("/").slice(0, 2).join("/");
    if (!SHARED_ALIASES.has(aliasRoot)) {
      report("deepShared", { specifier });
      return;
    }
    if (specifier !== aliasRoot) {
      report("deepShared", { specifier });
      return;
    }
  }

  if (layer === "shared") {
    if (
      specifier.includes("/src/app") ||
      specifier.includes("/src/features") ||
      specifier.startsWith("@features")
    ) {
      report("sharedToAppOrFeature", { specifier });
    }
    return;
  }

  if (layer === "app") {
    if (filePosix.includes("/tests/") && specifier.startsWith("@playwright/")) {
      return;
    }
    if (filePosix.includes("/tests/") && specifier === TEST_SUPPORT_ALIAS) {
      return;
    }
    if (specifier.startsWith("@")) {
      if (!APP_ALLOWED_ALIASES.has(specifier)) {
        if (specifier.startsWith("@shared/")) {
          report("deepShared", { specifier });
        } else {
          report("appAlias", { specifier });
        }
      }
      return;
    }
    const resolved = resolveRelativeSpecifier(fileDirPosix, specifier);
    if (!resolved) {
      return;
    }
    if (resolved.includes("/src/features/")) {
      report("appToFeatureDeep", { specifier });
    }
    if (resolved.includes("/src/workout/")) {
      report("appToFeatureDeep", { specifier });
    }
    return;
  }

  if (layer === "features-index") {
    if (specifier === "@shared/shell") {
      return;
    }
    if (specifier.startsWith("@")) {
      report("featuresIndexAlias", { specifier });
      return;
    }
    const resolved = resolveRelativeSpecifier(fileDirPosix, specifier);
    if (!resolved) {
      return;
    }
    const featureId = featureIdFromPath(resolved);
    if (
      featureId &&
      !resolved.endsWith("/index.ts") &&
      !resolved.endsWith("/index.tsx") &&
      !resolved.endsWith("/index.js")
    ) {
      report("featuresIndexDeep", { specifier });
    }
    if (!resolved.includes("/src/features/")) {
      report("featuresIndexOutside", { specifier });
    }
    return;
  }

  if (layer === "feature") {
    const owningFeature = featureIdFromPath(filePosix);
    if (specifier.startsWith("@")) {
      if (
        filePosix.includes("/tests/") &&
        (specifier === TEST_SUPPORT_ALIAS || specifier.startsWith("@playwright/"))
      ) {
        return;
      }
      if (!FEATURE_ALLOWED_ALIASES.has(specifier)) {
        if (specifier.startsWith("@shared/")) {
          report("deepShared", { specifier });
        } else {
          report("featureAlias", { specifier });
        }
      }
      return;
    }
    const resolved = resolveRelativeSpecifier(fileDirPosix, specifier);
    if (!resolved) {
      return;
    }
    if (resolved.includes("/src/app/")) {
      report("featureToApp", { specifier });
      return;
    }
    if (resolved.includes("/src/features/")) {
      const targetFeature = featureIdFromPath(resolved);
      if (targetFeature && targetFeature !== owningFeature) {
        report("featureToFeature", { specifier });
      }
      if (!targetFeature) {
        report("featureToFeature", { specifier });
      }
    }
    if (resolved.includes("/src/workout/")) {
      report("featureToFeature", { specifier });
    }
    if (resolved.includes("/src/shared/") && !resolved.includes("/src/shared/styles/")) {
      if (!specifier.startsWith("@shared")) {
        report("featureRelativeShared", { specifier });
      }
    }
    return;
  }

  if (layer === "tests" && !filePosix.includes("/src/features/") && !filePosix.includes("/src/app/")) {
    return;
  }
}

/** @type {import('eslint').Rule.RuleModule} */
export const featureBoundariesRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Enforce vertical-slice import boundaries for app, features, and shared",
    },
    messages: {
      sharedToAppOrFeature:
        'Shared code must not import from app or features ("{{specifier}}").',
      appAlias: 'App may only import @features, @shared/data, @shared/shell ("{{specifier}}").',
      appToFeatureDeep:
        'App must not import feature internals ("{{specifier}}").',
      deepShared:
        'Import shared layers through @shared/data or @shared/shell only ("{{specifier}}").',
      featuresIndexAlias:
        "features/index.ts must use relative ./<feature>/index.ts imports only.",
      featuresIndexDeep:
        'features/index.ts may only import each feature index ("{{specifier}}").',
      featuresIndexOutside:
        'features/index.ts imports must stay under src/features ("{{specifier}}").',
      featureAlias:
        'Features may only import @shared/data and @shared/shell ("{{specifier}}").',
      featureToApp: 'Features must not import the app shell ("{{specifier}}").',
      featureToFeature:
        'Features must not import other features ("{{specifier}}").',
      featureRelativeShared:
        'Features must use @shared/data or @shared/shell instead of relative shared paths ("{{specifier}}").',
    },
    schema: [],
  },
  create(context) {
    const checkAtRule = (atRule) => {
      const params = atRule.params.trim();
      const quoted = /^["'](.+)["']/u.exec(params);
      const specifier = quoted ? quoted[1] : params.split(/\s/u)[0];
      if (!specifier) {
        return;
      }
      checkImport(context, specifier, atRule);
    };

    return {
      ImportDeclaration(node) {
        checkImport(context, node.source.value, node.source);
      },
      ExportNamedDeclaration(node) {
        if (node.source) {
          checkImport(context, node.source.value, node.source);
        }
      },
      ExportAllDeclaration(node) {
        checkImport(context, node.source.value, node.source);
      },
      AtRule: {
        enter(atRule) {
          const name = atRule.name;
          if (name === "use" || name === "forward" || name === "import") {
            checkAtRule(atRule);
          }
        },
      },
    };
  },
};
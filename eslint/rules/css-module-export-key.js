import {
  exportKeysForModuleFile,
  resolveModuleScssPath,
} from "../css-module-keys.js";

/** @type {import('eslint').Rule.RuleModule} */
export const cssModuleExportKeyRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require styles.* member names to match camelCase exports from the imported .module.scss",
    },
    messages: {
      unknownKey:
        '"{{key}}" is not exported from {{module}} (camelCase from BEM in that file).',
      noStylesImport:
        "Use a default import from a colocated .module.scss for CSS module class names.",
    },
    schema: [],
  },
  create(context) {
    /** @type {Map<string, Set<string> | null>} */
    const keysByBinding = new Map();

    function registerStyleImport(node, localName, specifier) {
      if (node.importKind === "type") {
        return;
      }
      const modulePath = resolveModuleScssPath(context.filename, specifier);
      if (!modulePath) {
        return;
      }
      keysByBinding.set(localName, exportKeysForModuleFile(modulePath));
    }

    return {
      ImportDeclaration(node) {
        if (node.source.type !== "Literal" || typeof node.source.value !== "string") {
          return;
        }
        const specifier = node.source.value;
        if (!specifier.endsWith(".module.scss")) {
          return;
        }
        if (node.specifiers.length !== 1 || node.specifiers[0].type !== "ImportDefaultSpecifier") {
          return;
        }
        registerStyleImport(
          node,
          node.specifiers[0].local.name,
          specifier,
        );
      },
      MemberExpression(node) {
        if (node.computed || node.property.type !== "Identifier") {
          return;
        }
        if (node.object.type !== "Identifier") {
          return;
        }
        const binding = node.object.name;
        const keys = keysByBinding.get(binding);
        if (keys === undefined) {
          return;
        }
        if (keys === null) {
          return;
        }
        const key = node.property.name;
        if (keys.has(key)) {
          return;
        }
        context.report({
          node: node.property,
          messageId: "unknownKey",
          data: {
            key,
            module: binding,
          },
        });
      },
    };
  },
};
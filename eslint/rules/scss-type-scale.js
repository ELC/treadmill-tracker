import path from "node:path";

import scss from "postcss-scss";
import valueParser from "postcss-value-parser";

const FONT_SIZE_SCALE =
  /^var\(--font-size-(sm|base|lg|xl|2xl|display|icon-lg|back|restart-icon)\)$/u;
const FONT_SIZE_CUSTOM = /^var\(--[a-z0-9-]+(?:-size)?(?:,\s*.+)?\)$/u;
const FONT_WEIGHT = /^var\(--font-weight-(regular|semibold|bold)\)$/u;
const LINE_HEIGHT = /^var\(--line-height-(base|heading|stack|display|paused-letter)\)$/u;
const LINE_HEIGHT_CUSTOM = /^var\(--[a-z0-9-]+-line-height(?:,\s*.+)?\)$/u;
const FONT_FAMILY =
  /^(var\(--font-family-base\)|var\(--font-family-metric\)|inherit)$/u;

function locFromNode(node, sourceCode) {
  if (node.source?.start) {
    return {
      start: node.source.start,
      end: node.source.end ?? node.source.start,
    };
  }
  return {
    start: sourceCode.ast.loc.start,
    end: sourceCode.ast.loc.end,
  };
}

function isExemptStylesheet(filename) {
  const normalized = filename.replaceAll("\\", "/");
  if (normalized.endsWith("/src/index.scss")) {
    return true;
  }
  if (normalized.includes("/src/styles/")) {
    return true;
  }
  return false;
}

function normalizePath(filename) {
  return filename.replaceAll("\\", "/");
}

function isAllowListed(filename, allowFiles) {
  if (!Array.isArray(allowFiles) || allowFiles.length === 0) {
    return false;
  }
  const normalized = normalizePath(filename);
  return allowFiles.some((entry) => normalized.endsWith(entry.replaceAll("\\", "/")));
}

function isAllowedFontSize(value) {
  const trimmed = value.trim();
  if (trimmed === "0") {
    return true;
  }
  if (FONT_SIZE_SCALE.test(trimmed)) {
    return true;
  }
  if (FONT_SIZE_CUSTOM.test(trimmed)) {
    return true;
  }
  return /^var\(--[a-z0-9-]+/iu.test(trimmed);
}

function firstVarArg(value) {
  const trimmed = value.trim();
  const parsed = valueParser(trimmed);
  const fn = parsed.nodes.find((node) => node.type === "function" && node.value === "var");
  if (!fn || fn.nodes.length === 0) {
    return trimmed;
  }
  const word = fn.nodes.find((node) => node.type === "word");
  return word ? `var(${word.value})` : trimmed;
}

/** @type {import('eslint').Rule.RuleModule} */
export const scssTypeScaleRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Enforce typography tokens for font-size, font-weight, line-height, and font-family",
    },
    messages: {
      parseError: "Could not parse SCSS: {{message}}",
      fontSize: 'font-size "{{value}}" must use a type-scale or component size token.',
      fontWeight: 'font-weight "{{value}}" must use var(--font-weight-*).',
      lineHeight: 'line-height "{{value}}" must use var(--line-height-*).',
      fontFamily:
        'font-family "{{value}}" must use var(--font-family-base) or inherit.',
    },
    schema: [
      {
        type: "object",
        properties: {
          allowFiles: {
            type: "array",
            items: { type: "string" },
          },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const filename = context.filename;
    if (!filename.endsWith(".scss") || isExemptStylesheet(filename)) {
      return {};
    }

    const allowFiles = context.options[0]?.allowFiles;
    if (isAllowListed(filename, allowFiles)) {
      return {};
    }

    return {
      Program(node) {
        const text = context.sourceCode.getText();
        let root;

        try {
          root = scss.parse(text);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          context.report({ node, messageId: "parseError", data: { message } });
          return;
        }

        root.walkDecls((decl) => {
          const value = decl.value.trim();
          if (decl.prop === "font-size" && !isAllowedFontSize(value)) {
            context.report({
              node,
              loc: locFromNode(decl, context.sourceCode),
              messageId: "fontSize",
              data: { value },
            });
          }
          if (
            decl.prop === "font-weight" &&
            !FONT_WEIGHT.test(value) &&
            !/var\(--font-weight-/u.test(value)
          ) {
            context.report({
              node,
              loc: locFromNode(decl, context.sourceCode),
              messageId: "fontWeight",
              data: { value },
            });
          }
          if (decl.prop === "line-height") {
            const primary = firstVarArg(value);
            const allowed =
              LINE_HEIGHT.test(value) ||
              LINE_HEIGHT.test(primary) ||
              LINE_HEIGHT_CUSTOM.test(value) ||
              /var\(--line-height-/u.test(value);
            if (!allowed) {
              context.report({
                node,
                loc: locFromNode(decl, context.sourceCode),
                messageId: "lineHeight",
                data: { value },
              });
            }
          }
          if (decl.prop === "font-family" && !FONT_FAMILY.test(value)) {
            context.report({
              node,
              loc: locFromNode(decl, context.sourceCode),
              messageId: "fontFamily",
              data: { value },
            });
          }
        });
      },
    };
  },
};
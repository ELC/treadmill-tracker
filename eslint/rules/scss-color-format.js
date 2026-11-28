import path from "node:path";

import scss from "postcss-scss";
import valueParser from "postcss-value-parser";

const ALLOWED_COLOR_WORDS = new Set([
  "transparent",
  "currentcolor",
  "inherit",
  "none",
]);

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

function isTokensFile(filename) {
  return path.basename(filename) === "tokens.scss";
}

function isColorProperty(prop) {
  return (
    prop === "color" ||
    prop === "background" ||
    prop === "background-color" ||
    prop === "border-color" ||
    prop.endsWith("-color")
  );
}

function walkForRawColors(nodes, report) {
  for (const node of nodes) {
    if (node.type === "function") {
      const name = node.value.toLowerCase();
      if (name === "var" || name === "calc" || name === "color-mix") {
        if (name === "var" || name === "calc") {
          continue;
        }
        walkForRawColors(node.nodes, report);
        continue;
      }
      if (name === "hsl" || name === "hsla") {
        continue;
      }
      if (name === "rgb" || name === "rgba" || name === "linear-gradient" || name === "conic-gradient") {
        if (name === "linear-gradient" || name === "conic-gradient") {
          walkForRawColors(node.nodes, report);
        } else {
          report(name);
        }
        continue;
      }
      walkForRawColors(node.nodes, report);
      continue;
    }
    if (node.type === "word") {
      const lower = node.value.toLowerCase();
      if (node.value.startsWith("#")) {
        report("hex");
        continue;
      }
      if (
        ALLOWED_COLOR_WORDS.has(lower) ||
        lower === "solid" ||
        lower === "auto"
      ) {
        continue;
      }
    }
  }
}

/** @type {import('eslint').Rule.RuleModule} */
export const scssColorFormatRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require hsl(), var(), calc(), or color-mix() for colors in tokens.scss",
    },
    messages: {
      parseError: "Could not parse SCSS: {{message}}",
      rawColor:
        'Color "{{hint}}" is not allowed in tokens. Use hsl(), var(), calc(), or color-mix().',
    },
    schema: [],
  },
  create(context) {
    const filename = context.filename;
    if (!filename.endsWith(".scss") || !isTokensFile(filename)) {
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
          if (!isColorProperty(decl.prop) && decl.prop !== "background") {
            const lower = decl.prop.toLowerCase();
            if (!lower.includes("color") && decl.prop !== "background") {
              return;
            }
          }
          const parsed = valueParser(decl.value);
          walkForRawColors(parsed.nodes, (hint) => {
            context.report({
              node,
              loc: locFromNode(decl, context.sourceCode),
              messageId: "rawColor",
              data: { hint },
            });
          });
        });
      },
    };
  },
};
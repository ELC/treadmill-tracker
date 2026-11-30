/** @type {import('eslint').Rule.RuleModule} */
export const cssModuleClassNameRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require className values from a colocated default styles import",
    },
    messages: {
      stringLiteral:
        "Use styles.* from a colocated .module.scss import instead of a string className.",
      invalidStyles:
        "className must use the default import from ./<SameBasename>.module.scss.",
    },
    schema: [],
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.name !== "className") {
          return;
        }
        const value = node.value;
        if (!value) {
          return;
        }
        if (value.type === "Literal" && typeof value.value === "string") {
          context.report({ node: value, messageId: "stringLiteral" });
        }
        if (value.type === "JSXExpressionContainer") {
          const expr = value.expression;
          if (expr.type === "Literal" && typeof expr.value === "string") {
            context.report({ node: expr, messageId: "stringLiteral" });
          }
        }
      },
    };
  },
};
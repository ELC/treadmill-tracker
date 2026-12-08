/** @param {import('estree').CallExpression} node */
function isExpectCall(node) {
  const callee = node.callee;
  if (callee.type === "Identifier") {
    return callee.name === "expect";
  }
  return (
    callee.type === "MemberExpression" &&
    callee.object.type === "Identifier" &&
    callee.object.name === "expect"
  );
}

/** Views and drivers report state; specs own every assertion. */
/** @type {import('eslint').Rule.RuleModule} */
export const playwrightViewNoExpectRule = {
  meta: {
    type: "problem",
    docs: {
      description: "Playwright views, drivers, and fixtures must not assert",
    },
    messages: {
      noExpect:
        "Views and drivers must not call expect(). Return the state and assert in the spec (use expect.poll for retries).",
    },
    schema: [],
  },
  create(context) {
    return {
      CallExpression(node) {
        if (isExpectCall(node)) {
          context.report({ node, messageId: "noExpect" });
        }
      },
    };
  },
};

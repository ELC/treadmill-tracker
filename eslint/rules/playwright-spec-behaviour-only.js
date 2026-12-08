const DOM_QUERY_METHODS = new Set([
  "locator",
  "getByTestId",
  "getByRole",
  "getByText",
  "getByLabel",
  "getByPlaceholder",
  "getByAltText",
  "getByTitle",
  "evaluate",
  "evaluateHandle",
]);

/** Specs drive the app through view/driver fixtures; they never touch the DOM or `page`. */
/** @type {import('eslint').Rule.RuleModule} */
export const playwrightSpecBehaviourOnlyRule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Playwright specs must use view/driver fixtures, not `page`, locators, or page.evaluate",
    },
    messages: {
      noPage:
        "Specs must not use Playwright's `page`. Request a view or driver fixture (see src/tests/fixtures.ts) and call its methods.",
      noDomQuery:
        "Specs must not call `{{ name }}()`. Move the interaction into a View/driver method.",
    },
    schema: [],
  },
  create(context) {
    return {
      Identifier(node) {
        if (node.name === "page") {
          context.report({ node, messageId: "noPage" });
        }
      },
      CallExpression(node) {
        const callee = node.callee;
        if (
          callee.type === "MemberExpression" &&
          callee.property.type === "Identifier" &&
          DOM_QUERY_METHODS.has(callee.property.name)
        ) {
          context.report({
            node,
            messageId: "noDomQuery",
            data: { name: callee.property.name },
          });
        }
      },
    };
  },
};

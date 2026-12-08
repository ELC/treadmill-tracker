import { test as base, expect } from "@playwright/test";

import { blockGoogleTagManager } from "@tests/support";

import { FeedbackView } from "./FeedbackView.js";

type FeedbackFixtures = {
  feedback: FeedbackView;
};

export const test = base.extend<FeedbackFixtures>({
  feedback: async ({ page }, use) => {
    await blockGoogleTagManager(page);
    const feedback = new FeedbackView(page);
    await feedback.acceptSubmissions();
    await use(feedback);
  },
});

export { expect };

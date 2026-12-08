import { test as base } from "@playwright/test";

import { FeedbackView } from "./FeedbackView.js";

type FeedbackFixtures = {
  feedback: FeedbackView;
};

export const test = base.extend<FeedbackFixtures>({
  feedback: async ({ page }, use) => {
    const feedback = new FeedbackView(page);
    await feedback.acceptSubmissions();
    await use(feedback);
  },
});

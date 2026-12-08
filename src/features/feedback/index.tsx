import { AppFeature } from "@shared/shell";

import { FeedbackFormPanel } from "./FeedbackPage/FeedbackFormPanel/FeedbackFormPanel.js";
import { FeedbackPage } from "./FeedbackPage/FeedbackPage.js";
import { FeedbackSentPanel } from "./FeedbackPage/FeedbackSentPanel/FeedbackSentPanel.js";

export const feedbackFeature = new AppFeature({
  id: "feedback",
  routes: [
    {
      path: "feedback",
      element: (
        <FeedbackPage>
          <FeedbackFormPanel />
        </FeedbackPage>
      ),
    },
    {
      path: "feedback/thanks",
      element: (
        <FeedbackPage>
          <FeedbackSentPanel />
        </FeedbackPage>
      ),
    },
  ],
  homeEntries: [
    {
      path: "/feedback",
      label: "Feedback",
      icon: "✉",
      testId: "home-feedback",
    },
  ],
});

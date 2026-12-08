import type { ReactElement } from "react";
import { Link, useSearchParams } from "react-router-dom";

import styles from "./FeedbackSentPanel.module.scss";

import {
  FEEDBACK_CONTACT_PARAM,
  FeedbackContact,
  feedbackContactFromString,
} from "../../feedbackContact.js";
import { FEEDBACK_PATH } from "../../feedbackPaths.js";

const SENT_EMOJI: Record<FeedbackContact, string> = {
  [FeedbackContact.Provided]: "💌",
  [FeedbackContact.Omitted]: "🙏",
};

export function FeedbackSentPanel(): ReactElement {
  const [searchParams] = useSearchParams();
  const contact = feedbackContactFromString(searchParams.get(FEEDBACK_CONTACT_PARAM));

  return (
    <section
      className={styles.feedbackSent}
      data-testid="feedback-sent"
      aria-labelledby="feedback-sent-title"
    >
      <span
        className={styles.feedbackSentEmoji}
        data-testid="feedback-sent-emoji"
        aria-hidden="true"
      >
        {SENT_EMOJI[contact]}
      </span>
      <h2 id="feedback-sent-title" className={styles.feedbackSentTitle}>
        Thanks for your feedback!
      </h2>
      <p className={styles.feedbackSentMessage}>
        Your comments help improve the next version
      </p>
      <Link
        className={styles.feedbackSentSendMore}
        data-testid="feedback-send-more"
        to={FEEDBACK_PATH}
      >
        I have more suggestions
      </Link>
      <Link className={styles.feedbackSentHome} data-testid="feedback-home" to="/">
        Back to home
      </Link>
    </section>
  );
}

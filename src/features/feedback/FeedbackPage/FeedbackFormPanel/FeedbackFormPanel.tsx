import { useState, type FormEvent, type ReactElement } from "react";
import { useNavigate } from "react-router-dom";

import styles from "./FeedbackFormPanel.module.scss";

import { AnalyticsEventName, useAnalytics } from "@shared/shell";

import {
  feedbackContact,
  feedbackHasContact,
  sendFeedback,
  type FeedbackSubmission,
} from "../../feedbackForm.js";
import { feedbackThanksUrl } from "../../feedbackPaths.js";
import { useOnlineStatus } from "../../useOnlineStatus.js";

const FeedbackSendStatus = {
  Idle: "idle",
  Sending: "sending",
  Failed: "failed",
} as const;

type FeedbackSendStatus = (typeof FeedbackSendStatus)[keyof typeof FeedbackSendStatus];

export function FeedbackFormPanel(): ReactElement {
  const navigate = useNavigate();
  const { trackEvent } = useAnalytics();
  const online = useOnlineStatus();
  const [feedback, setFeedback] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<FeedbackSendStatus>(FeedbackSendStatus.Idle);

  const sending = status === FeedbackSendStatus.Sending;
  const canSend = online && !sending && feedback.trim() !== "";

  const onSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!canSend) {
      return;
    }
    const submission: FeedbackSubmission = { feedback, email };
    const analyticsParams = { has_contact: feedbackHasContact(submission) };
    setStatus(FeedbackSendStatus.Sending);
    sendFeedback(submission).then(
      () => {
        trackEvent({ name: AnalyticsEventName.FeedbackSubmit, params: analyticsParams });
        void navigate(feedbackThanksUrl(feedbackContact(submission)), { replace: true });
      },
      () => {
        trackEvent({
          name: AnalyticsEventName.FeedbackSubmitError,
          params: analyticsParams,
        });
        setStatus(FeedbackSendStatus.Failed);
      },
    );
  };

  let notice: ReactElement | null = null;
  if (!online) {
    notice = (
      <p className={styles.feedbackFormNotice} data-testid="feedback-offline" role="status">
        You&apos;re offline. Connect to the internet to send feedback.
      </p>
    );
  } else if (status === FeedbackSendStatus.Failed) {
    notice = (
      <p className={styles.feedbackFormNotice} data-testid="feedback-error" role="alert">
        Couldn&apos;t send your feedback. Check your connection and try again.
      </p>
    );
  }

  return (
    <form className={styles.feedbackForm} data-testid="feedback-form" onSubmit={onSubmit}>
      <label className={styles.feedbackFormTextField}>
        <span className={styles.feedbackFormLabel}>Feedback</span>
        <textarea
          className={styles.feedbackFormText}
          data-testid="feedback-text"
          value={feedback}
          required
          placeholder="What's working, what isn't, what you'd like to see…"
          onChange={(event) => {
            setFeedback(event.target.value);
          }}
        />
      </label>
      <label className={styles.feedbackFormField}>
        <span className={styles.feedbackFormLabelRow}>
          <span className={styles.feedbackFormLabel}>Email (optional)</span>
          <span className={styles.feedbackFormHint}>We&apos;ll tell you when it&apos;s live</span>
        </span>
        <input
          className={styles.feedbackFormEmail}
          data-testid="feedback-email"
          type="email"
          autoComplete="email"
          value={email}
          placeholder="you@example.com"
          onChange={(event) => {
            setEmail(event.target.value);
          }}
        />
      </label>
      {notice}
      <button
        className={styles.feedbackFormSend}
        data-testid="feedback-send"
        type="submit"
        disabled={!canSend}
      >
        {sending ? "Sending…" : "Send"}
      </button>
    </form>
  );
}

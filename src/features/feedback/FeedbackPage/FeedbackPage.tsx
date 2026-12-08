import type { ReactElement, ReactNode } from "react";
import { Link } from "react-router-dom";

import styles from "./FeedbackPage.module.scss";

import { SHELL_NAV_CHEVRON_ICON } from "../shellNavIcon.js";

export type FeedbackPageProps = {
  children: ReactNode;
};

export function FeedbackPage({ children }: FeedbackPageProps): ReactElement {
  return (
    <div className={styles.feedbackView} data-testid="feedback-view">
      <header className={styles.feedbackViewHeader}>
        <Link
          className={styles.feedbackViewBack}
          data-testid="feedback-back"
          to="/"
          aria-label="Back to home"
        >
          {SHELL_NAV_CHEVRON_ICON}
        </Link>
        <h1 className={styles.feedbackViewTitle}>Feedback</h1>
      </header>
      {children}
    </div>
  );
}

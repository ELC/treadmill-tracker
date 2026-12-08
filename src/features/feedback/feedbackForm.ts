import { FeedbackContact } from "./feedbackContact.js";

/** Google Form "Treadmill Tracker Feedback"; responses land in its linked Sheet. */
const FEEDBACK_FORM_ID =
  "1FAIpQLSdmXyMGIGnAusc0uJaNxNNO252SRGmUTByZ-aDBXHyRip7k7A";

export const FEEDBACK_FORM_RESPONSE_URL = `https://docs.google.com/forms/d/e/${FEEDBACK_FORM_ID}/formResponse`;

/** Required paragraph question. */
export const FEEDBACK_TEXT_ENTRY = "entry.526585448";

/** Optional "Contact information"; Google rejects the whole response unless it is an email. */
export const FEEDBACK_CONTACT_ENTRY = "entry.1812537540";

export type FeedbackSubmission = {
  feedback: string;
  email: string;
};

export function feedbackHasContact(submission: FeedbackSubmission): boolean {
  return submission.email.trim() !== "";
}

export function feedbackContact(submission: FeedbackSubmission): FeedbackContact {
  return feedbackHasContact(submission) ? FeedbackContact.Provided : FeedbackContact.Omitted;
}

/**
 * Posts to Google Forms without CORS: the response is opaque, so a resolved
 * promise only means the request left the device. Rejects on network failure.
 */
export async function sendFeedback(submission: FeedbackSubmission): Promise<void> {
  const body = new URLSearchParams();
  body.set(FEEDBACK_TEXT_ENTRY, submission.feedback.trim());
  if (feedbackHasContact(submission)) {
    body.set(FEEDBACK_CONTACT_ENTRY, submission.email.trim());
  }
  await fetch(FEEDBACK_FORM_RESPONSE_URL, {
    method: "POST",
    mode: "no-cors",
    body,
  });
}

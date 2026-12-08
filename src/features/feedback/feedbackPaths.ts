import { FEEDBACK_CONTACT_PARAM, type FeedbackContact } from "./feedbackContact.js";

export const FEEDBACK_PATH = "/feedback";

export const FEEDBACK_THANKS_PATH = "/feedback/thanks";

export function feedbackThanksUrl(contact: FeedbackContact): string {
  const search = new URLSearchParams({ [FEEDBACK_CONTACT_PARAM]: contact });
  return `${FEEDBACK_THANKS_PATH}?${search.toString()}`;
}

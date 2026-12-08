export const FeedbackContact = {
  Provided: "provided",
  Omitted: "omitted",
} as const;

export type FeedbackContact = (typeof FeedbackContact)[keyof typeof FeedbackContact];

export const FEEDBACK_CONTACT_PARAM = "contact";

export function feedbackContactFromString(value: string | null): FeedbackContact {
  return value === FeedbackContact.Provided ? FeedbackContact.Provided : FeedbackContact.Omitted;
}

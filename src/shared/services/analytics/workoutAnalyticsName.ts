const GA_PARAM_MAX_LENGTH = 100;

/** Trims, collapses whitespace, lowercases, and caps length for GA event params. */
export function sanitizeWorkoutName(name: string): string {
  const collapsed = name.trim().replace(/\s+/g, " ");
  return collapsed.slice(0, GA_PARAM_MAX_LENGTH).toLowerCase();
}
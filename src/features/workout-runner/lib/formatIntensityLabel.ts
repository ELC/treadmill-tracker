/** Accent label for non-zero intensity steps (e.g. `+2`, `-1`). */
export function formatIntensityLabel(steps: number): string {
  if (steps > 0) {
    return `+${String(steps)}`;
  }
  return String(steps);
}
/** Speed and incline bounds for planned set values (catalog, saved, editor). */
export const WORKOUT_SPEED_KMH_MIN = 1.0;
export const WORKOUT_SPEED_KMH_MAX = 9.9;
export const WORKOUT_INCLINE_PERCENT_MIN = 0;
export const WORKOUT_INCLINE_PERCENT_MAX = 20;

export const INTENSITY_SPEED_STEP_KMH = 0.1;
export const INTENSITY_INCLINE_STEP_PERCENT = 1;

export function clampWorkoutSpeedKmh(value: number): number {
  const rounded = Math.round(value * 10) / 10;
  if (rounded < WORKOUT_SPEED_KMH_MIN) {
    return WORKOUT_SPEED_KMH_MIN;
  }
  if (rounded > WORKOUT_SPEED_KMH_MAX) {
    return WORKOUT_SPEED_KMH_MAX;
  }
  return rounded;
}

export function clampWorkoutInclinePercent(value: number): number {
  const rounded = Math.round(value * 2) / 2;
  if (rounded < WORKOUT_INCLINE_PERCENT_MIN) {
    return WORKOUT_INCLINE_PERCENT_MIN;
  }
  if (rounded > WORKOUT_INCLINE_PERCENT_MAX) {
    return WORKOUT_INCLINE_PERCENT_MAX;
  }
  return rounded;
}
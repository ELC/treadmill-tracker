import {
  type WorkoutAnalyticsSource,
  type WorkoutEventBaseParams,
} from "./analyticsEvent.js";
import { sanitizeWorkoutName } from "./workoutAnalyticsName.js";

export type WorkoutEventBaseInput = {
  workoutName: string;
  workoutSource: WorkoutAnalyticsSource;
  setCount: number;
  plannedSeconds: number;
};

export function workoutEventBaseParams(
  input: WorkoutEventBaseInput,
): WorkoutEventBaseParams {
  return {
    workout_name: sanitizeWorkoutName(input.workoutName),
    workout_source: input.workoutSource,
    set_count: input.setCount,
    planned_seconds: input.plannedSeconds,
  };
}
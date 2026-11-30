import type { Workout } from "../models/index.js";
import {
  workoutLibraryController,
  type StartWorkoutOption,
} from "./workoutLibrary.js";

export type { StartWorkoutOption } from "./workoutLibrary.js";

export function startWorkoutOptions(
  savedWorkouts: readonly Workout[],
): StartWorkoutOption[] {
  return workoutLibraryController
    .startListEntries(savedWorkouts)
    .map((entry) => entry.startWorkoutOption(savedWorkouts))
    .filter((option): option is StartWorkoutOption => option !== null);
}
import { createWorkoutLocalStorageController } from "@shared/services";

import { Workout } from "./models/workout.js";

export const workoutStorageController = createWorkoutLocalStorageController<Workout>({
  serializeEntity: (workout) => workout.serialize(),
  loadEntity: (record) => Workout.load(record),
  entityKey: (workout) => workout.id,
});
import { WorkoutSessionStatus } from "../workoutSession.js";
import { positiveIntOrZeroSchema, type PositiveIntOrZero } from "@shared/data";
import { WorkoutSessionStateBase } from "./workoutSessionStateBase.js";

export class FinishedWorkoutSessionState extends WorkoutSessionStateBase {
  readonly status = WorkoutSessionStatus.Finished;
  readonly isTimerActive = false;

  constructor(currentSetIndex: PositiveIntOrZero) {
    super(currentSetIndex, positiveIntOrZeroSchema.parse(0));
  }
}

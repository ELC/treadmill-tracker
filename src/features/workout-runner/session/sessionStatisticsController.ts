import type { Workout } from "@shared/data";
import {
  SessionRunStatistics,
  WorkoutIntensity,
} from "../models/index.js";
import { CommitElapsedSessionTransition } from "./recordSessionTransitionInput.js";
import type { RecordSessionTransitionInput } from "./recordSessionTransitionInput.js";

/** Per-set credits and session elapsed totals without React. */
export class SessionStatisticsController {
  readonly workout: Workout;
  sessionStatistics: SessionRunStatistics;
  intensity: WorkoutIntensity;

  constructor(
    workout: Workout,
    sessionStatistics: SessionRunStatistics,
    intensity: WorkoutIntensity,
  ) {
    this.workout = workout;
    this.sessionStatistics = sessionStatistics;
    this.intensity = intensity;
  }

  static forWorkout(workout: Workout): SessionStatisticsController {
    return new SessionStatisticsController(
      workout,
      SessionRunStatistics.forWorkout(workout),
      WorkoutIntensity.none(),
    );
  }

  applyIntensity(intensity: WorkoutIntensity): void {
    this.intensity = intensity;
  }

  recordTransition(input: RecordSessionTransitionInput): SessionRunStatistics {
    const { prior, next } = input;
    if (input.commit instanceof CommitElapsedSessionTransition) {
      const activeSet = this.intensity.applyToSet(
        this.workout.setAt(prior.currentSetIndex),
      );
      this.sessionStatistics = this.sessionStatistics
        .withElapsedSecond(activeSet)
        .recordTransition(prior, next);
      return this.sessionStatistics;
    }
    this.sessionStatistics = this.sessionStatistics.recordTransition(
      prior,
      next,
    );
    return this.sessionStatistics;
  }

  reset(): SessionRunStatistics {
    this.sessionStatistics = SessionRunStatistics.forWorkout(this.workout);
    return this.sessionStatistics;
  }
}

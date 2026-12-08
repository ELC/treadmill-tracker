import {
  clampWorkoutInclinePercent,
  clampWorkoutSpeedKmh,
  INTENSITY_INCLINE_STEP_PERCENT,
  INTENSITY_SPEED_STEP_KMH,
  Workout,
  WorkoutSet,
} from "@shared/data";

export const IntensityDirection = {
  Up: "up",
  Down: "down",
} as const;

export type IntensityDirection =
  (typeof IntensityDirection)[keyof typeof IntensityDirection];

export const IntensityMetric = {
  Speed: "speed",
  Incline: "incline",
  Combined: "combined",
} as const;

export type IntensityMetric =
  (typeof IntensityMetric)[keyof typeof IntensityMetric];

/** Whole steps added to every set's baseline speed and incline. */
export class WorkoutIntensity {
  private static readonly zero = new WorkoutIntensity(0, 0);

  readonly speedSteps: number;
  readonly inclineSteps: number;

  private constructor(speedSteps: number, inclineSteps: number) {
    this.speedSteps = speedSteps;
    this.inclineSteps = inclineSteps;
  }

  static none(): WorkoutIntensity {
    return WorkoutIntensity.zero;
  }

  static of(speedSteps: number, inclineSteps: number): WorkoutIntensity {
    return new WorkoutIntensity(speedSteps, inclineSteps);
  }

  static uniform(steps: number): WorkoutIntensity {
    return new WorkoutIntensity(steps, steps);
  }

  applyToSet(set: WorkoutSet): WorkoutSet {
    const speed =
      clampWorkoutSpeedKmh(
        set.speedKmh + this.speedSteps * INTENSITY_SPEED_STEP_KMH,
      );
    const incline = clampWorkoutInclinePercent(
      set.inclinePercent + this.inclineSteps * INTENSITY_INCLINE_STEP_PERCENT,
    );
    return new WorkoutSet(set.name, set.durationSeconds, speed, incline);
  }

  applyTo(workout: Workout): Workout {
    const sets = workout.sets.map((set) => this.applyToSet(set));
    return new Workout(workout.name, sets, workout.id);
  }

  /** One Step on `metric`, or `this` when no set's displayed value would change. */
  withStep(
    metric: IntensityMetric,
    direction: IntensityDirection,
    workout: Workout,
  ): WorkoutIntensity {
    if (metric === IntensityMetric.Speed) {
      return this.withSpeedStep(direction, workout);
    }
    if (metric === IntensityMetric.Incline) {
      return this.withInclineStep(direction, workout);
    }
    return this.withCombinedStep(direction, workout);
  }

  canStep(
    metric: IntensityMetric,
    direction: IntensityDirection,
    workout: Workout,
  ): boolean {
    return this.withStep(metric, direction, workout) !== this;
  }

  private withSpeedStep(
    direction: IntensityDirection,
    workout: Workout,
  ): WorkoutIntensity {
    const delta = direction === IntensityDirection.Up ? 1 : -1;
    const candidate = new WorkoutIntensity(this.speedSteps + delta, this.inclineSteps);
    if (!WorkoutIntensity.speedDiffersForWorkout(this, candidate, workout)) {
      return this;
    }
    return candidate;
  }

  private withInclineStep(
    direction: IntensityDirection,
    workout: Workout,
  ): WorkoutIntensity {
    const delta = direction === IntensityDirection.Up ? 1 : -1;
    const candidate = new WorkoutIntensity(this.speedSteps, this.inclineSteps + delta);
    if (!WorkoutIntensity.inclineDiffersForWorkout(this, candidate, workout)) {
      return this;
    }
    return candidate;
  }

  private withCombinedStep(
    direction: IntensityDirection,
    workout: Workout,
  ): WorkoutIntensity {
    const delta = direction === IntensityDirection.Up ? 1 : -1;
    let nextSpeed = this.speedSteps;
    let nextIncline = this.inclineSteps;
    const speedCandidate = new WorkoutIntensity(this.speedSteps + delta, this.inclineSteps);
    if (WorkoutIntensity.speedDiffersForWorkout(this, speedCandidate, workout)) {
      nextSpeed = speedCandidate.speedSteps;
    }
    const inclineCandidate = new WorkoutIntensity(this.speedSteps, this.inclineSteps + delta);
    if (WorkoutIntensity.inclineDiffersForWorkout(this, inclineCandidate, workout)) {
      nextIncline = inclineCandidate.inclineSteps;
    }
    if (nextSpeed === this.speedSteps && nextIncline === this.inclineSteps) {
      return this;
    }
    return new WorkoutIntensity(nextSpeed, nextIncline);
  }

  private static speedDiffersForWorkout(
    prior: WorkoutIntensity,
    next: WorkoutIntensity,
    workout: Workout,
  ): boolean {
    for (const set of workout.sets) {
      if (prior.applyToSet(set).speedKmh !== next.applyToSet(set).speedKmh) {
        return true;
      }
    }
    return false;
  }

  private static inclineDiffersForWorkout(
    prior: WorkoutIntensity,
    next: WorkoutIntensity,
    workout: Workout,
  ): boolean {
    for (const set of workout.sets) {
      if (
        prior.applyToSet(set).inclinePercent !== next.applyToSet(set).inclinePercent
      ) {
        return true;
      }
    }
    return false;
  }
}
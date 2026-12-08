import {
  FinishedWorkoutSessionState,
  LastPausedWorkoutSessionState,
  PausedWorkoutSessionStateBase,
  RunningWorkoutSessionStateBase,
  SessionRunStatistics,
  StartedWorkoutSessionState,
  hasPrevious,
  hasUpcoming,
  parseWorkoutSessionSnapshot,
  type Workout,
  type WorkoutIntensity,
  type WorkoutSessionSnapshot,
  type WorkoutSessionState,
} from "../models/index.js";

/**
 * One **Workout session**: timeline state plus this run's statistics, moved
 * together so credits always match the state they describe. Every action
 * returns the next session, or `this` when the action does not apply.
 */
export class WorkoutSession {
  readonly workout: Workout;
  readonly state: WorkoutSessionState;
  readonly statistics: SessionRunStatistics;

  private constructor(
    workout: Workout,
    state: WorkoutSessionState,
    statistics: SessionRunStatistics,
  ) {
    this.workout = workout;
    this.state = state;
    this.statistics = statistics;
  }

  static start(workout: Workout): WorkoutSession {
    return new WorkoutSession(
      workout,
      StartedWorkoutSessionState.fromWorkout(workout),
      SessionRunStatistics.forWorkout(workout),
    );
  }

  get snapshot(): WorkoutSessionSnapshot {
    return parseWorkoutSessionSnapshot(this.workout, this.state);
  }

  get isTimerActive(): boolean {
    return this.state.isTimerActive;
  }

  /** One wall-clock second, credited at the intensity-adjusted active set. */
  tick(intensity: WorkoutIntensity): WorkoutSession {
    const state = this.state;
    if (!(state instanceof RunningWorkoutSessionStateBase)) {
      return this;
    }
    const activeSet = intensity.applyToSet(
      this.workout.setAt(state.currentSetIndex),
    );
    const statistics = this.statistics.withElapsedSecond(activeSet);
    return this.moveTo(state.tick(this.workout), statistics);
  }

  pause(): WorkoutSession {
    const state = this.state;
    if (!(state instanceof RunningWorkoutSessionStateBase)) {
      return this;
    }
    return this.moveTo(state.pause(), this.statistics);
  }

  resume(): WorkoutSession {
    const state = this.state;
    if (!(state instanceof PausedWorkoutSessionStateBase)) {
      return this;
    }
    return this.moveTo(state.resume(), this.statistics);
  }

  goToNextSet(): WorkoutSession {
    const state = this.state;
    if (state.currentSetIndex >= this.workout.sets.length - 1) {
      return this;
    }
    if (!hasUpcoming(state)) {
      return this;
    }
    return this.moveTo(state.goToUpcoming(this.workout), this.statistics);
  }

  goToPreviousSet(): WorkoutSession {
    const state = this.state;
    if (state.currentSetIndex <= 0) {
      return this;
    }
    if (!hasPrevious(state)) {
      return this;
    }
    return this.moveTo(state.goToPrevious(this.workout), this.statistics);
  }

  backFromCompletion(): WorkoutSession {
    if (!(this.state instanceof FinishedWorkoutSessionState)) {
      return this;
    }
    return this.moveTo(
      LastPausedWorkoutSessionState.fromWorkout(this.workout),
      this.statistics,
    );
  }

  /** A restart begins a new **Workout session** with empty statistics. */
  restart(): WorkoutSession {
    return WorkoutSession.start(this.workout);
  }

  private moveTo(
    next: WorkoutSessionState,
    statistics: SessionRunStatistics,
  ): WorkoutSession {
    return new WorkoutSession(
      this.workout,
      next,
      statistics.recordTransition(this.state, next),
    );
  }
}

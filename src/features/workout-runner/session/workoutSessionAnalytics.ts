import {
  AnalyticsEventName,
  WorkoutSetManualDirection,
  WorkoutSetTransitionKind,
  workoutSetViewParams,
  type AnalyticsEventInput,
  type WorkoutEventBaseParams,
  type WorkoutSetViewTransition,
} from "@shared/shell";

import {
  WorkoutSessionStatus,
  type WorkoutIntensity,
} from "../models/index.js";
import { WorkoutSession, WorkoutSessionChange } from "./workoutSession.js";

export type WorkoutSessionAnalyticsContext = {
  baseParams: WorkoutEventBaseParams;
  intensity: WorkoutIntensity;
};

function setViewTransition(
  change: WorkoutSessionChange,
): WorkoutSetViewTransition {
  if (change === WorkoutSessionChange.MovedToNextSet) {
    return {
      transitionKind: WorkoutSetTransitionKind.Manual,
      manualDirection: WorkoutSetManualDirection.Next,
    };
  }
  if (change === WorkoutSessionChange.MovedToPreviousSet) {
    return {
      transitionKind: WorkoutSetTransitionKind.Manual,
      manualDirection: WorkoutSetManualDirection.Previous,
    };
  }
  return { transitionKind: WorkoutSetTransitionKind.Timer };
}

/**
 * Analytics events for one step from `prior` to `next`. A restart reports
 * only `workout_restart` (its jump back to the first set is not a set view).
 */
export function workoutSessionAnalyticsEvents(
  prior: WorkoutSession,
  next: WorkoutSession,
  context: WorkoutSessionAnalyticsContext,
): AnalyticsEventInput[] {
  if (prior === next || prior.workout !== next.workout) {
    return [];
  }

  const { baseParams, intensity } = context;
  const setIndex = next.state.currentSetIndex;

  if (next.change === WorkoutSessionChange.Restarted) {
    return [
      {
        name: AnalyticsEventName.WorkoutRestart,
        params: {
          ...baseParams,
          speed_intensity: intensity.speedSteps,
          incline_intensity: intensity.inclineSteps,
        },
      },
    ];
  }

  const events: AnalyticsEventInput[] = [];

  if (next.change === WorkoutSessionChange.Paused) {
    events.push({
      name: AnalyticsEventName.WorkoutPause,
      params: { ...baseParams, set_index: setIndex },
    });
  }

  if (next.change === WorkoutSessionChange.Resumed) {
    events.push({
      name: AnalyticsEventName.WorkoutResume,
      params: { ...baseParams, set_index: setIndex },
    });
  }

  if (prior.state.currentSetIndex !== setIndex) {
    events.push({
      name: AnalyticsEventName.WorkoutSetView,
      params: workoutSetViewParams(
        baseParams,
        setIndex,
        setViewTransition(next.change),
      ),
    });
  }

  const finished = next.state.status === WorkoutSessionStatus.Finished;
  const wasFinished = prior.state.status === WorkoutSessionStatus.Finished;
  if (finished && !wasFinished) {
    events.push({
      name: AnalyticsEventName.WorkoutComplete,
      params: {
        ...baseParams,
        elapsed_seconds: next.statistics.sessionElapsedSeconds,
      },
    });
  }

  return events;
}

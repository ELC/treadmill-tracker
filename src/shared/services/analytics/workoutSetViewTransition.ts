import type { WorkoutEventBaseParams } from "./analyticsEvent.js";

export const WorkoutSetTransitionKind = {
  Timer: "timer",
  Manual: "manual",
} as const;

export type WorkoutSetTransitionKind =
  (typeof WorkoutSetTransitionKind)[keyof typeof WorkoutSetTransitionKind];

export const WorkoutSetManualDirection = {
  Next: "next",
  Previous: "previous",
} as const;

export type WorkoutSetManualDirection =
  (typeof WorkoutSetManualDirection)[keyof typeof WorkoutSetManualDirection];

export type WorkoutSetViewTimerTransition = {
  transitionKind: typeof WorkoutSetTransitionKind.Timer;
};

export type WorkoutSetViewManualTransition = {
  transitionKind: typeof WorkoutSetTransitionKind.Manual;
  manualDirection: WorkoutSetManualDirection;
};

export type WorkoutSetViewTransition =
  | WorkoutSetViewTimerTransition
  | WorkoutSetViewManualTransition;

export type WorkoutSetViewTimerParams = WorkoutEventBaseParams & {
  set_index: number;
  transition_kind: typeof WorkoutSetTransitionKind.Timer;
};

export type WorkoutSetViewManualParams = WorkoutEventBaseParams & {
  set_index: number;
  transition_kind: typeof WorkoutSetTransitionKind.Manual;
  manual_direction: WorkoutSetManualDirection;
};

export type WorkoutSetViewParams = WorkoutSetViewTimerParams | WorkoutSetViewManualParams;

export function workoutSetViewParams(
  base: WorkoutEventBaseParams,
  setIndex: number,
  transition: WorkoutSetViewTransition,
): WorkoutSetViewParams {
  if (transition.transitionKind === WorkoutSetTransitionKind.Manual) {
    return {
      ...base,
      set_index: setIndex,
      transition_kind: WorkoutSetTransitionKind.Manual,
      manual_direction: transition.manualDirection,
    };
  }
  return {
    ...base,
    set_index: setIndex,
    transition_kind: WorkoutSetTransitionKind.Timer,
  };
}
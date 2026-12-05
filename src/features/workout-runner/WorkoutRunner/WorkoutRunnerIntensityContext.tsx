import { createContext, useContext, type ReactElement, type ReactNode } from "react";

import type { Workout } from "@shared/data";

import type { UseIntensityEditModeReturn } from "../hooks/useIntensityEditMode.js";
import type { UseWorkoutIntensityReturn } from "../hooks/useWorkoutIntensity.js";
import {
  IntensityDirection,
  WorkoutIntensity,
} from "../models/index.js";

type WorkoutRunnerIntensityContextValue = {
  workout: Workout;
  intensity: WorkoutIntensity;
  stepSpeed: UseWorkoutIntensityReturn["stepSpeed"];
  stepIncline: UseWorkoutIntensityReturn["stepIncline"];
  stepCombined: UseWorkoutIntensityReturn["stepCombined"];
  canIncreaseSpeed: boolean;
  canDecreaseSpeed: boolean;
  canIncreaseIncline: boolean;
  canDecreaseIncline: boolean;
  canIncreaseCombined: boolean;
  canDecreaseCombined: boolean;
  editMode: UseIntensityEditModeReturn;
  onIntensityStep: () => void;
};

const WorkoutRunnerIntensityContext =
  createContext<WorkoutRunnerIntensityContextValue | null>(null);

type WorkoutRunnerIntensityProviderProps = {
  workout: Workout;
  intensityState: UseWorkoutIntensityReturn;
  editModeState: UseIntensityEditModeReturn;
  children: ReactNode;
};

export function WorkoutRunnerIntensityProvider({
  workout,
  intensityState,
  editModeState,
  children,
}: WorkoutRunnerIntensityProviderProps): ReactElement {
  const { intensity, stepSpeed, stepIncline, stepCombined } = intensityState;
  const { notifyIntensityEditActivity } = editModeState;

  const onIntensityStep = (): void => {
    notifyIntensityEditActivity();
  };

  const value: WorkoutRunnerIntensityContextValue = {
    workout,
    intensity,
    stepSpeed,
    stepIncline,
    stepCombined,
    canIncreaseSpeed: intensity.canStepSpeed(IntensityDirection.Up, workout),
    canDecreaseSpeed: intensity.canStepSpeed(IntensityDirection.Down, workout),
    canIncreaseIncline: intensity.canStepIncline(
      IntensityDirection.Up,
      workout,
    ),
    canDecreaseIncline: intensity.canStepIncline(
      IntensityDirection.Down,
      workout,
    ),
    canIncreaseCombined: intensity.canStepCombined(
      IntensityDirection.Up,
      workout,
    ),
    canDecreaseCombined: intensity.canStepCombined(
      IntensityDirection.Down,
      workout,
    ),
    editMode: editModeState,
    onIntensityStep,
  };

  return (
    <WorkoutRunnerIntensityContext.Provider value={value}>
      {children}
    </WorkoutRunnerIntensityContext.Provider>
  );
}

export function useWorkoutRunnerIntensity(): WorkoutRunnerIntensityContextValue {
  const value = useContext(WorkoutRunnerIntensityContext);
  if (!value) {
    throw new Error(
      "useWorkoutRunnerIntensity requires WorkoutRunnerIntensityProvider",
    );
  }
  return value;
}
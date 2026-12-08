import { createContext, useContext, type ReactElement, type ReactNode } from "react";

import type {
  UseIntensityEditModeReturn,
  WorkoutIntensityControls,
} from "../hooks/index.js";

type WorkoutRunnerIntensityContextValue = WorkoutIntensityControls & {
  editMode: UseIntensityEditModeReturn;
  onIntensityStep: () => void;
};

const WorkoutRunnerIntensityContext =
  createContext<WorkoutRunnerIntensityContextValue | null>(null);

type WorkoutRunnerIntensityProviderProps = {
  intensityControls: WorkoutIntensityControls;
  editModeState: UseIntensityEditModeReturn;
  children: ReactNode;
};

export function WorkoutRunnerIntensityProvider({
  intensityControls,
  editModeState,
  children,
}: WorkoutRunnerIntensityProviderProps): ReactElement {
  const { notifyIntensityEditActivity } = editModeState;

  const value: WorkoutRunnerIntensityContextValue = {
    ...intensityControls,
    editMode: editModeState,
    onIntensityStep: notifyIntensityEditActivity,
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

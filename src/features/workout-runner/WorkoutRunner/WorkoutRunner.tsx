import { useEffect, type ReactElement } from "react";

import { BlinkPreference, useSettings } from "@shared/data";

import {
  useActiveWorkout,
  useIntensityEditMode,
  useScreenWakeLock,
  useSessionStatistics,
  useWorkoutIntensity,
  useWorkoutSession,
} from "../hooks/index.js";
import { WorkoutRunnerBody } from "./WorkoutRunnerBody.js";
import { WorkoutRunnerPausedOverlay } from "./WorkoutRunnerPausedStatus.js";

export function WorkoutRunner(): ReactElement {
  const workout = useActiveWorkout();
  const intensityState = useWorkoutIntensity(workout);
  const { intensity } = intensityState;
  const { sessionStatistics, ...statisticsActions } = useSessionStatistics(
    workout,
    intensity,
  );
  const { snapshot, ...actions } = useWorkoutSession(workout, statisticsActions);
  const { intensityEditTimeout, keepScreenAwake } = useSettings();
  const editModeState = useIntensityEditMode(snapshot, intensityEditTimeout);
  const displaySnapshot = snapshot.withIntensity(intensity);
  const wakeLockEnabled = keepScreenAwake === BlinkPreference.On;

  useScreenWakeLock(wakeLockEnabled, snapshot.status);

  useEffect(() => {
    document.title = workout.name;
  }, [workout.name]);

  return (
    <>
      <WorkoutRunnerPausedOverlay snapshot={snapshot} />
      <WorkoutRunnerBody
        snapshot={snapshot}
        displaySnapshot={displaySnapshot}
        workout={workout}
        sessionStatistics={sessionStatistics}
        actions={actions}
        intensityState={intensityState}
        editModeState={editModeState}
      />
    </>
  );
}

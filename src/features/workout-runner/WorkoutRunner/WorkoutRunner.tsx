import { useEffect, type ReactElement } from "react";
import { useSearchParams } from "react-router-dom";

import { BlinkPreference, useSettings } from "@shared/data";

import {
  useActiveWorkout,
  useIntensityEditMode,
  useScreenWakeLock,
  useUrlWorkoutIntensity,
  useWorkoutAnalytics,
  useWorkoutSession,
} from "../hooks/index.js";
import { WorkoutRunnerBody } from "./WorkoutRunnerBody.js";
import { WorkoutRunnerPausedOverlay } from "./WorkoutRunnerPausedStatus.js";

export function WorkoutRunner(): ReactElement {
  const [searchParams] = useSearchParams();
  const workoutKey = searchParams.get("workout") ?? "";
  const workout = useActiveWorkout();
  const intensityControls = useUrlWorkoutIntensity(workout);
  const { intensity } = intensityControls;
  const { session, snapshot, sessionStatistics, ...sessionActions } =
    useWorkoutSession(workout, intensity);
  useWorkoutAnalytics({ workout, workoutKey, session, intensity });
  const { intensityEditTimeout, keepScreenAwake } = useSettings().settings;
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
        actions={sessionActions}
        intensityControls={intensityControls}
        editModeState={editModeState}
      />
    </>
  );
}

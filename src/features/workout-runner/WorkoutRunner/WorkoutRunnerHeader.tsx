import styles from "./WorkoutRunner.module.scss";
import type { ReactElement } from "react";
import { createPortal } from "react-dom";

import {
  SessionRunStatisticsDisplay,
  WorkoutSessionStatus,
  type Workout,
  type WorkoutSessionSnapshot,
} from "../models/index.js";
import { IntensityEditIcon } from "../lib/intensityIcons.js";
import { useRunShellTitleSlot } from "../RunPage/RunShellTitleSlot.js";
import { useWorkoutRunnerIntensity } from "./WorkoutRunnerIntensityContext.js";
import { useWorkoutRunnerSession } from "./WorkoutRunnerSessionContext.js";

type WorkoutRunnerHeaderProps = {
  workout: Workout;
  snapshot: WorkoutSessionSnapshot;
};

export function WorkoutRunnerHeader({
  workout,
  snapshot,
}: WorkoutRunnerHeaderProps): ReactElement {
  const { sessionStatistics } = useWorkoutRunnerSession();
  const { sessionElapsedText } = new SessionRunStatisticsDisplay(
    sessionStatistics,
  );

  const titleSlot = useRunShellTitleSlot();
  const { editMode } = useWorkoutRunnerIntensity();
  const showIntensityEdit = snapshot.status !== WorkoutSessionStatus.Finished;

  const intensityEditControl = showIntensityEdit ? (
    <button
      type="button"
      className={styles.workoutRunnerIntensityEdit}
      data-testid="workout-runner-intensity-edit"
      aria-label="Edit speed and incline intensity"
      aria-pressed={editMode.isEditing}
      onClick={editMode.toggleEditMode}
    >
      <span className={styles.workoutRunnerIntensityEditIcon}>
        <IntensityEditIcon />
      </span>
    </button>
  ) : null;

  const shellNameStack = (
    <div className={styles.workoutRunnerShellTitleRow}>
      <div className={styles.workoutRunnerShellNameStack}>
      <p
        className={styles.workoutRunnerSessionActive}
        data-testid="workout-runner-session-elapsed"
      >
        <span
          className={[
            styles.workoutRunnerSessionActiveValue,
            styles.workoutRunnerSessionActiveValueShell,
          ].join(" ")}
          data-testid="workout-runner-session-elapsed-value"
        >
          {sessionElapsedText}
        </span>
      </p>
      <h1
        className={styles.workoutRunnerTitle}
        data-testid="workout-runner-title"
      >
        {workout.name}
      </h1>
      </div>
      {intensityEditControl}
    </div>
  );

  if (titleSlot === null) {
    return <></>;
  }

  return createPortal(shellNameStack, titleSlot);
}
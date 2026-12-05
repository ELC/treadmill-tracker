import styles from "./WorkoutRunner.module.scss";
import type { ReactElement } from "react";
import { createPortal } from "react-dom";

import {
  SessionRunStatisticsDisplay,
  type Workout,
} from "../models/index.js";
import { useRunShellTitleSlot } from "../RunPage/RunShellTitleSlot.js";
import { useWorkoutRunnerSession } from "./WorkoutRunnerSessionContext.js";

type WorkoutRunnerHeaderProps = {
  workout: Workout;
};

export function WorkoutRunnerHeader({
  workout,
}: WorkoutRunnerHeaderProps): ReactElement {
  const { sessionStatistics } = useWorkoutRunnerSession();
  const { sessionElapsedText } = new SessionRunStatisticsDisplay(
    sessionStatistics,
  );

  const titleSlot = useRunShellTitleSlot();

  const shellNameStack = (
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
  );

  if (titleSlot === null) {
    return <></>;
  }

  return createPortal(shellNameStack, titleSlot);
}
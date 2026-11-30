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

  const titleField = (
    <div className={styles.workoutRunnerTitleField}>
      <h1
        className={styles.workoutRunnerTitle}
        data-testid="workout-runner-title"
      >
        {workout.name}
      </h1>
    </div>
  );

  const titleInShell =
    titleSlot !== null ? createPortal(titleField, titleSlot) : null;

  return (
    <>
      {titleInShell}
      <header className={styles.workoutRunnerHeader}>
        <p
          className={styles.workoutRunnerSessionActive}
          data-testid="workout-runner-session-elapsed"
        >
          <span
            className={styles.workoutRunnerSessionActiveValue}
            data-testid="workout-runner-session-elapsed-value"
          >
            {sessionElapsedText}
          </span>
        </p>
      </header>
    </>
  );
}
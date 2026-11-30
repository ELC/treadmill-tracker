import styles from "./WorkoutRunner.module.scss";
import type { ReactElement } from "react";

import {
  SessionRunStatisticsDisplay,
  type Workout,
} from "../models/index.js";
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

  return (
    <header className={styles.workoutRunnerHeader}>
      <div className={styles.workoutRunnerHeading}>
        <h1
          className={styles.workoutRunnerTitle}
          data-testid="workout-runner-title"
        >
          {workout.name}
        </h1>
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
      </div>
    </header>
  );
}
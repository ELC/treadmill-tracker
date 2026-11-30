import type { ReactElement } from "react";

import styles from "./WorkoutCompletePanel.module.scss";

import { SessionRunStatisticsDisplay } from "../models/index.js";
import { useWorkoutRunnerSession } from "../WorkoutRunner/WorkoutRunnerSessionContext.js";

export function WorkoutCompletePanel(): ReactElement {
  const { sessionStatistics } = useWorkoutRunnerSession();
  const {
    sessionElapsedText,
    sessionDistanceKmText,
    averageSpeedKmhText,
    averageInclinePercentText,
  } = new SessionRunStatisticsDisplay(sessionStatistics);

  return (
    <section
      className={styles.workoutComplete}
      data-testid="workout-complete"
    >
      <div className={styles.workoutCompleteLead}>
        <h2 className={styles.workoutCompleteHeading}>Congratulations</h2>
        <div className={styles.workoutCompleteDistance}>
          <span className={styles.workoutCompleteDistanceName}>Total distance</span>
          <span
            className={styles.workoutCompleteDistanceValue}
            data-testid="workout-complete-total-distance"
          >
            {sessionDistanceKmText}
          </span>
        </div>
      </div>
      <dl className={styles.workoutCompleteStats}>
        <div className={styles.workoutCompleteStat}>
          <dt className={styles.workoutCompleteStatName}>Total time</dt>
          <dd
            className={styles.workoutCompleteStatValue}
            data-testid="workout-complete-total-time"
          >
            {sessionElapsedText}
          </dd>
        </div>
        <div className={styles.workoutCompleteStat}>
          <dt className={styles.workoutCompleteStatName}>Average speed (km/h)</dt>
          <dd
            className={styles.workoutCompleteStatValue}
            data-testid="workout-complete-average-speed"
          >
            {averageSpeedKmhText}
          </dd>
        </div>
        <div className={styles.workoutCompleteStat}>
          <dt className={styles.workoutCompleteStatName}>Average incline</dt>
          <dd
            className={styles.workoutCompleteStatValue}
            data-testid="workout-complete-average-incline"
          >
            {averageInclinePercentText}
          </dd>
        </div>
      </dl>
    </section>
  );
}

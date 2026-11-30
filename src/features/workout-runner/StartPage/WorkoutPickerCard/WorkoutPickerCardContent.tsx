import type { ReactElement } from "react";

import styles from "./WorkoutPickerCard.module.scss";

import type { Workout } from "@shared/data";

import { WorkoutPickerSummaryDisplay } from "../../lib/workoutPickerSummary.js";

type WorkoutPickerCardContentProps = {
  workout: Workout;
};

export function WorkoutPickerCardContent({
  workout,
}: WorkoutPickerCardContentProps): ReactElement {
  const {
    totalDurationText,
    totalDistanceKmText,
    averageSpeedKmhText,
    averageInclinePercentText,
  } = new WorkoutPickerSummaryDisplay(workout);

  return (
    <>
      <h2 className={styles.workoutPickerCardName}>{workout.name}</h2>
      <dl className={styles.workoutPickerCardStats}>
        <div className={styles.workoutPickerCardStat}>
          <dt className={styles.workoutPickerCardStatTerm}>Time</dt>
          <dd className={styles.workoutPickerCardStatValue}>{totalDurationText}</dd>
        </div>
        <div className={styles.workoutPickerCardStat}>
          <dt className={styles.workoutPickerCardStatTerm}>Distance</dt>
          <dd className={styles.workoutPickerCardStatValue}>{totalDistanceKmText}</dd>
        </div>
        <div className={styles.workoutPickerCardStat}>
          <dt className={styles.workoutPickerCardStatTerm}>Speed</dt>
          <dd className={styles.workoutPickerCardStatValue}>{averageSpeedKmhText}</dd>
        </div>
        <div className={styles.workoutPickerCardStat}>
          <dt className={styles.workoutPickerCardStatTerm}>Incline</dt>
          <dd className={styles.workoutPickerCardStatValue}>
            {averageInclinePercentText}
          </dd>
        </div>
      </dl>
    </>
  );
}